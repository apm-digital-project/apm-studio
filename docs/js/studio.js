/* =====================================================================
 * APM Studio — MESIN IKLAN BERGERAK 5 SCENE (Canvas 2D, 100% di browser)
 * Masalah → Dampak → Tujuan → Cara Pakai (UI mockup hidup) → Harga & CTA
 * Ekspor: PNG carousel (5 slide ≥1080px) & video WebM/MP4 (MediaRecorder)
 * ===================================================================== */
var Studio = (function () {
  'use strict';
  var RASIO = { '9:16': [540, 960], '4:5': [576, 720], '1:1': [600, 600], '16:9': [960, 540] };
  var DURASI = { 15: [3, 3, 3, 4, 2], 20: [3, 4, 4, 6, 3], 30: [4, 6, 6, 9, 5] };
  var TEMA = {
    aurora: { a: '#2B1F6B', b: '#4B35A8', c: '#8FA6F7', aksen: '#3DA5FF', aksen2: '#D96AE6', teks: '#FFFFFF', label: 'Aurora Violet' },
    emerald: { a: '#071913', b: '#0F3B2E', c: '#0A261E', aksen: '#10B981', aksen2: '#34D399', teks: '#FFFFFF', label: 'APM Dark Emerald' },
    mint: { a: '#E8F5EF', b: '#F4F7F5', c: '#CDEFE0', aksen: '#059669', aksen2: '#10B981', teks: '#0A261E', label: 'Mint Clean Light' },
    navy: { a: '#0B1B3A', b: '#132B5C', c: '#1E3A5F', aksen: '#F5A623', aksen2: '#3DA5FF', teks: '#FFFFFF', label: 'Corporate Navy' }
  };
  var NAMA_ADEGAN = ['Hook & Masalah', 'Dampak', 'Tujuan & Solusi', 'Cara Pakai', 'Harga & CTA'];

  /* ---------- helper gambar ---------- */
  function ease(t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); }
  function memantul(t) { t = Math.max(0, Math.min(1, t)); var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function teksBungkus(c, s, x, y, maxW, lh, maks) {
    var kata = String(s || '').split(' '), baris = [], b = '';
    kata.forEach(function (k) { var coba = b ? b + ' ' + k : k; if (c.measureText(coba).width > maxW && b) { baris.push(b); b = k; } else b = coba; });
    if (b) baris.push(b); if (maks && baris.length > maks) { baris = baris.slice(0, maks); baris[maks - 1] += '…'; }
    baris.forEach(function (bs, i) { c.fillText(bs, x, y + i * lh); }); return baris.length * lh;
  }
  function font(c, px, berat, judul) { c.font = (berat || 600) + ' ' + Math.round(px) + 'px ' + (judul ? 'Poppins, "Segoe UI", sans-serif' : 'Inter, "Segoe UI", sans-serif'); }
  function pil(c, x, y, teks, px, bg, fg, tengah) {
    font(c, px, 700); var w = c.measureText(teks).width + px * 1.6, hh = px * 2;
    if (tengah) x -= w / 2; c.fillStyle = bg; rr(c, x, y, w, hh, hh / 2); c.fill(); c.fillStyle = fg; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(teks, x + px * .8, y + hh / 2 + 1); c.textBaseline = 'alphabetic'; return w;
  }
  function kaca(c, x, y, w, h, r, tm, kuat) { c.fillStyle = tm.teks === '#FFFFFF' ? 'rgba(255,255,255,' + (kuat || .12) + ')' : 'rgba(255,255,255,.75)'; rr(c, x, y, w, h, r); c.fill(); c.strokeStyle = tm.teks === '#FFFFFF' ? 'rgba(255,255,255,.3)' : 'rgba(5,150,105,.35)'; c.lineWidth = 1.5; c.stroke(); }
  function latar(c, W, H, tm, t) {
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, tm.a); g.addColorStop(.55, tm.b); g.addColorStop(1, tm.c); c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[.15, .1, tm.aksen2, .45], [.9, .85, tm.aksen, .4], [.6, .4, tm.c, .25]].forEach(function (b, i) {
      var x = (b[0] + Math.sin(t * .4 + i) * .05) * W, y = (b[1] + Math.cos(t * .3 + i) * .05) * H, r = Math.max(W, H) * .45;
      var rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, hexA(b[2], b[3])); rg.addColorStop(1, hexA(b[2], 0)); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    });
    c.save(); c.strokeStyle = hexA(tm.aksen, .25); c.lineWidth = 1.2; c.translate(W * .92, H * .08); c.rotate(t * .15); var R = Math.min(W, H) * .22;
    c.beginPath(); c.arc(0, 0, R, 0, 6.28); c.stroke(); [.38, .7].forEach(function (k) { c.beginPath(); c.ellipse(0, 0, R, R * k, 0, 0, 6.28); c.stroke(); c.beginPath(); c.ellipse(0, 0, R * k, R, 0, 0, 6.28); c.stroke(); }); c.restore();
    for (var i = 0; i < 14; i++) { var px = ((i * 97) % 100) / 100 * W, py = ((i * 57 + t * 12 * (1 + i % 3)) % 100) / 100 * H; c.fillStyle = 'rgba(255,255,255,' + (.15 + .25 * Math.abs(Math.sin(t * 2 + i))) + ')'; c.beginPath(); c.arc(px, H - py, 1.6, 0, 6.28); c.fill(); }
  }

  /* ---------- Pustaka simulasi UI bergerak per preset ---------- */
  var MOCKUP = {
    pos_cafe: function (c, x, y, w, h, t, tm) {
      var tiles = ['Kopi Susu', 'Americano', 'Croissant', 'Matcha'], harga = [18000, 15000, 22000, 20000], siklus = t % 6, aktif = Math.min(3, Math.floor(siklus / .8));
      font(c, w * .055, 700, true); c.fillStyle = tm.teks; c.fillText('Kasir • Kedai', x + w * .06, y + h * .07);
      tiles.forEach(function (n, i) { var tx = x + w * .06 + (i % 2) * w * .46, ty = y + h * .11 + Math.floor(i / 2) * h * .17, tw = w * .42, th = h * .15;
        kaca(c, tx, ty, tw, th, 12, tm, i <= aktif && siklus < 3.6 ? .28 : .12); font(c, w * .045, 600); c.fillStyle = tm.teks; c.fillText(n, tx + 10, ty + th * .45); font(c, w * .04, 500); c.fillStyle = hexA(tm.aksen, 1); c.fillText('Rp' + (harga[i] / 1000) + 'rb', tx + 10, ty + th * .75); });
      var jml = siklus < 3.2 ? aktif + 1 : 4, sub = harga.slice(0, jml).reduce(function (a, b) { return a + b; }, 0);
      kaca(c, x + w * .06, y + h * .47, w * .88, h * .2, 14, tm); font(c, w * .042, 600); c.fillStyle = tm.teks;
      for (var i = 0; i < Math.min(jml, 3); i++) c.fillText('• ' + tiles[i], x + w * .1, y + h * (.52 + i * .045));
      font(c, w * .055, 700, true); c.fillText('Rp' + sub.toLocaleString('id-ID'), x + w * .5, y + h * .64);
      var bayar = siklus > 3.4; c.fillStyle = bayar ? tm.aksen : hexA(tm.aksen, .5); rr(c, x + w * .06, y + h * .7, w * .88, h * .07, h * .035); c.fill(); font(c, w * .048, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(bayar ? 'Bayar QRIS / Tunai ✓' : 'Bayar', x + w / 2, y + h * .745); c.textAlign = 'left';
      if (siklus > 3.8) { var s = ease((siklus - 3.8) / .8); c.fillStyle = '#fff'; rr(c, x + w * .2, y + h * .79, w * .6, h * .14 * s, 6); c.fill(); c.fillStyle = '#333'; font(c, w * .035, 600); if (s > .6) { c.fillText('STRUK #0214', x + w * .26, y + h * .83); c.fillText('Total Rp' + sub.toLocaleString('id-ID'), x + w * .26, y + h * .87); } }
      if (siklus > 4.8) pil(c, x + w / 2, y + h * .935, 'Stok otomatis berkurang', w * .035, hexA(tm.aksen2, .9), '#fff', true);
      if (siklus < 3.2) tap(c, x + w * .27 + (aktif % 2) * w * .46, y + h * .185 + Math.floor(aktif / 2) * h * .17, t, tm);
    },
    absensi_qr: function (c, x, y, w, h, t, tm) {
      var s = t % 6; font(c, w * .055, 700, true); c.fillStyle = tm.teks; c.fillText('Absensi Kelas 7A', x + w * .06, y + h * .07);
      var qx = x + w * .2, qy = y + h * .12, q = w * .6; kaca(c, qx - 8, qy - 8, q + 16, q + 16, 16, tm);
      c.fillStyle = tm.teks === '#FFFFFF' ? '#fff' : '#0A261E'; for (var i = 0; i < 9; i++) for (var j = 0; j < 9; j++) if ((i * 7 + j * 3 + i * j) % 3 === 0 || (i < 3 && j < 3) || (i < 3 && j > 5) || (i > 5 && j < 3)) c.fillRect(qx + i * q / 9 + 2, qy + j * q / 9 + 2, q / 9 - 4, q / 9 - 4);
      if (s < 2) { var ly = qy + (s / 2) * q; c.fillStyle = hexA(tm.aksen, .9); c.shadowColor = tm.aksen; c.shadowBlur = 16; c.fillRect(qx, ly, q, 3); c.shadowBlur = 0; }
      if (s > 2) { var r = (s - 2) % 1.2 / 1.2; c.strokeStyle = hexA('#34D399', 1 - r); c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2, y + h * .6, w * .1 + r * w * .25, 0, 6.28); c.stroke(); pil(c, x + w / 2, y + h * .57, 'GPS terkunci • radius 50 m', w * .036, 'rgba(5,150,105,.9)', '#fff', true); }
      if (s > 3) { c.fillStyle = '#34D399'; c.beginPath(); c.arc(x + w / 2, y + h * .71, w * .07, 0, 6.28); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + w * .47, y + h * .71); c.lineTo(x + w * .495, y + h * .73); c.lineTo(x + w * .54, y + h * .69); c.stroke(); }
      if (s > 3.8) { kaca(c, x + w * .06, y + h * .79, w * .88, h * .14, 14, tm, .2); font(c, w * .06, 700, true); c.fillStyle = tm.teks; c.fillText('Hadir 28/30', x + w * .1, y + h * .85); font(c, w * .037, 600); c.fillStyle = hexA(tm.aksen, 1); c.fillText('Kirim info ke WA orang tua ✓', x + w * .1, y + h * .9); }
    },
    antrean: function (c, x, y, w, h, t, tm) {
      var s = t % 6, slot = ['09.00', '09.30', '10.00', '10.30', '11.00', '11.30']; font(c, w * .055, 700, true); c.fillStyle = tm.teks; c.fillText('Pilih Jam Layanan', x + w * .06, y + h * .07);
      slot.forEach(function (j, i) { var tx = x + w * .06 + (i % 3) * w * .3, ty = y + h * .11 + Math.floor(i / 3) * h * .09, pilih = s > 1 && i === 2; c.fillStyle = pilih ? tm.aksen : 'rgba(255,255,255,.14)'; rr(c, tx, ty, w * .26, h * .07, 12); c.fill(); font(c, w * .045, 700); c.fillStyle = pilih ? '#fff' : tm.teks; c.textAlign = 'center'; c.fillText(j, tx + w * .13, ty + h * .045); c.textAlign = 'left'; });
      if (s < 1.2) tap(c, x + w * .51, y + h * .145, t, tm);
      if (s > 1.6) { var k = memantul((s - 1.6) / .6); c.save(); c.translate(x + w / 2, y + h * .45); c.scale(k, k); kaca(c, -w * .32, -h * .09, w * .64, h * .18, 18, tm, .25); font(c, w * .04, 600); c.fillStyle = tm.teks; c.textAlign = 'center'; c.fillText('Nomor antrean Anda', 0, -h * .03); font(c, w * .12, 700, true); c.fillText('A-014', 0, h * .06); c.restore(); c.textAlign = 'left'; }
      if (s > 3) { c.fillStyle = '#0d0828'; rr(c, x + w * .08, y + h * .62, w * .84, h * .17, 10); c.fill(); c.strokeStyle = tm.aksen; c.lineWidth = 2; c.stroke(); font(c, w * .045, 600); c.fillStyle = '#9fb3ff'; c.fillText('MONITOR', x + w * .12, y + h * .67); font(c, w * .07, 700, true); c.fillStyle = Math.floor(t * 3) % 2 ? '#fff' : tm.aksen; c.fillText('Panggil A-014', x + w * .12, y + h * .75); }
      if (s > 4.2) pil(c, x + w / 2, y + h * .84, '🔔 Giliran Anda sebentar lagi', w * .038, hexA(tm.aksen2, .95), '#fff', true);
    },
    kurir: function (c, x, y, w, h, t, tm) {
      var s = (t % 7) / 7; c.save(); rr(c, x + w * .04, y + h * .04, w * .92, h * .62, 16); c.clip(); c.fillStyle = '#16113f'; c.fillRect(x, y, w, h);
      c.strokeStyle = 'rgba(143,166,247,.18)'; c.lineWidth = 1; for (var i = 0; i < 12; i++) { c.beginPath(); c.moveTo(x, y + i * h * .06); c.lineTo(x + w, y + i * h * .06 + 20); c.stroke(); c.beginPath(); c.moveTo(x + i * w * .1, y); c.lineTo(x + i * w * .1 - 30, y + h); c.stroke(); }
      var rute = [[.15, .55], [.3, .45], [.42, .5], [.55, .3], [.72, .28], [.85, .12]].map(function (p) { return [x + p[0] * w, y + p[1] * h]; });
      c.strokeStyle = tm.aksen; c.lineWidth = 5; c.shadowColor = tm.aksen; c.shadowBlur = 12; c.beginPath(); rute.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); c.shadowBlur = 0;
      var seg = s * (rute.length - 1), si = Math.min(rute.length - 2, Math.floor(seg)), f = seg - si, px = rute[si][0] + (rute[si + 1][0] - rute[si][0]) * f, py = rute[si][1] + (rute[si + 1][1] - rute[si][1]) * f;
      [[rute[0], '#34D399', 'Jemput'], [rute[rute.length - 1], '#E5483B', 'Antar']].forEach(function (p) { c.fillStyle = p[1]; c.beginPath(); c.arc(p[0][0], p[0][1], 9, 0, 6.28); c.fill(); font(c, w * .035, 700); c.fillStyle = '#fff'; c.fillText(p[2], p[0][0] + 12, p[0][1] - 10); });
      c.fillStyle = tm.aksen2; c.shadowColor = tm.aksen2; c.shadowBlur = 18; c.beginPath(); c.arc(px, py, 11, 0, 6.28); c.fill(); c.shadowBlur = 0; font(c, w * .05, 700); c.fillText('🛵', px - 12, py - 14); c.restore();
      kaca(c, x + w * .06, y + h * .7, w * .88, h * .1, 14, tm, .2); font(c, w * .042, 600); c.fillStyle = tm.teks; c.fillText('Jarak 4,2 km • Ongkir otomatis', x + w * .1, y + h * .745); font(c, w * .055, 700, true); c.fillText('Rp12.000', x + w * .1, y + h * .785);
      if (s > .85) { kaca(c, x + w * .06, y + h * .83, w * .88, h * .1, 14, tm, .3); font(c, w * .042, 700); c.fillStyle = '#34D399'; c.fillText('✓ Order Selesai • Komisi Rp4.000', x + w * .1, y + h * .89); }
    },
    toko: function (c, x, y, w, h, t, tm) {
      var s = t % 6, geser = Math.min(1, s / 2) * h * .12; font(c, w * .055, 700, true); c.fillStyle = tm.teks; c.fillText('Katalog Toko', x + w * .06, y + h * .07);
      c.save(); c.beginPath(); c.rect(x, y + h * .1, w, h * .5); c.clip();
      ['Kemeja Linen', 'Hijab Voal', 'Tas Rotan', 'Sneakers', 'Dress Batik', 'Topi Bucket'].forEach(function (n, i) { var tx = x + w * .06 + (i % 2) * w * .46, ty = y + h * .11 + Math.floor(i / 2) * h * .2 - geser; kaca(c, tx, ty, w * .42, h * .18, 14, tm);
        var g = c.createLinearGradient(tx, ty, tx + w * .42, ty + h * .1); g.addColorStop(0, hexA(tm.aksen, .6)); g.addColorStop(1, hexA(tm.aksen2, .6)); c.fillStyle = g; rr(c, tx + 6, ty + 6, w * .42 - 12, h * .1, 10); c.fill();
        font(c, w * .038, 600); c.fillStyle = tm.teks; c.fillText(n, tx + 10, ty + h * .14); font(c, w * .035, 700); c.fillStyle = hexA(tm.aksen, 1); c.fillText('Rp' + (89 + i * 30) + 'rb', tx + 10, ty + h * .17); });
      c.restore();
      if (s > 2.2) { pil(c, x + w * .06, y + h * .62, 'Varian: M • Biru', w * .04, 'rgba(255,255,255,.2)', tm.teks); c.fillStyle = '#25D366'; rr(c, x + w * .06, y + h * .68, w * .88, h * .07, h * .035); c.fill(); font(c, w * .046, 700); c.fillStyle = '#06341a'; c.textAlign = 'center'; c.fillText('Checkout via WhatsApp', x + w / 2, y + h * .725); c.textAlign = 'left'; }
      if (s < 3 && s > 2.2) tap(c, x + w * .5, y + h * .715, t, tm);
      if (s > 3.2) { var k = ease((s - 3.2) / .6); c.globalAlpha = k; c.fillStyle = '#DCF8C6'; rr(c, x + w * .18, y + h * .78, w * .76, h * .15, 14); c.fill(); c.fillStyle = '#0b3d1f'; font(c, w * .036, 600); c.fillText('🧾 Pesanan #088', x + w * .22, y + h * .82); c.fillText('1× Kemeja Linen (M, Biru)', x + w * .22, y + h * .86); c.fillText('Total Rp89.000', x + w * .22, y + h * .9); c.globalAlpha = 1; }
    },
    ai_studio: function (c, x, y, w, h, t, tm) {
      var s = t % 7, teks = 'Kedai kopi sepi di hari kerja, mau naikkan omzet…', n = Math.floor(Math.min(1, s / 2) * teks.length);
      font(c, w * .055, 700, true); c.fillStyle = tm.teks; c.fillText('AI Diagnosis Bisnis', x + w * .06, y + h * .07);
      kaca(c, x + w * .06, y + h * .1, w * .88, h * .16, 14, tm); font(c, w * .04, 500); c.fillStyle = tm.teks; teksBungkus(c, teks.slice(0, n) + (s < 2 && Math.floor(t * 3) % 2 ? '|' : ''), x + w * .1, y + h * .15, w * .8, h * .04, 3);
      if (s > 2 && s < 3.4) for (var i = 0; i < 4; i++) { var g = c.createLinearGradient(x, 0, x + w, 0), o = ((t * .8) % 1); g.addColorStop(Math.max(0, o - .2), 'rgba(255,255,255,.08)'); g.addColorStop(o, hexA(tm.aksen2, .5)); g.addColorStop(Math.min(1, o + .2), 'rgba(255,255,255,.08)'); c.fillStyle = g; rr(c, x + w * .06, y + h * (.31 + i * .06), w * (.88 - i * .12), h * .035, 8); c.fill(); }
      if (s > 3.4) { var hs = ['✓ Masalah utama: promo hari kerja', '✓ Saran: paket kopi + roti Rp25rb', '✓ Caption siap posting (3 versi)']; hs.forEach(function (l, i) { if (s > 3.4 + i * .4) { font(c, w * .042, 600); c.fillStyle = tm.teks; c.fillText(l, x + w * .08, y + h * (.34 + i * .065)); } }); }
      if (s > 4.8) { var k = ease((s - 4.8) / 1); kaca(c, x + w * .06, y + h * .58, w * .88, h * .3, 14, tm, .18); font(c, w * .04, 600); c.fillStyle = tm.teks; c.fillText('Proyeksi omzet', x + w * .1, y + h * .63);
        [.3, .45, .55, .8].forEach(function (v, i) { var bh = h * .17 * v * k; c.fillStyle = i === 3 ? tm.aksen2 : hexA(tm.aksen, .8); rr(c, x + w * (.12 + i * .2), y + h * .84 - bh, w * .12, bh, 6); c.fill(); }); }
    }
  };
  function tap(c, x, y, t, tm) { var r = (t * 1.6) % 1; c.strokeStyle = hexA('#ffffff', 1 - r); c.lineWidth = 3; c.beginPath(); c.arc(x, y, 8 + r * 22, 0, 6.28); c.stroke(); c.fillStyle = hexA(tm.aksen, .9); c.beginPath(); c.arc(x, y, 7, 0, 6.28); c.fill(); }
  function hp(c, x, y, w, h, tm, t, template) {
    c.save(); c.shadowColor = hexA(tm.aksen, .6); c.shadowBlur = 30; c.fillStyle = '#0d0828'; rr(c, x - 8, y - 8, w + 16, h + 16, w * .13); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = hexA(tm.aksen, .8); c.lineWidth = 2; c.stroke(); c.beginPath(); rr(c, x, y, w, h, w * .1); c.clip();
    var g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, tm.b); g.addColorStop(1, tm.a); c.fillStyle = g; c.fillRect(x, y, w, h);
    (MOCKUP[template] || MOCKUP.pos_cafe)(c, x, y, w, h, t, tm); c.restore();
    c.fillStyle = '#0d0828'; rr(c, x + w * .35, y - 2, w * .3, 12, 6); c.fill();
  }
  function laptop(c, x, y, w, h, tm, t, template) {
    c.save(); c.fillStyle = '#0d0828'; rr(c, x - 10, y - 10, w + 20, h + 20, 14); c.fill(); c.strokeStyle = hexA(tm.aksen, .7); c.lineWidth = 2; c.stroke();
    c.beginPath(); rr(c, x, y, w, h, 8); c.clip(); c.fillStyle = tm.a; c.fillRect(x, y, w, h);
    font(c, h * .07, 700, true); c.fillStyle = tm.teks; c.fillText('Dashboard Owner', x + w * .05, y + h * .14);
    [.4, .65, .5, .85, .7, .95].forEach(function (v, i) { var bh = h * .5 * v * (.7 + .3 * Math.abs(Math.sin(t + i))); c.fillStyle = i % 2 ? hexA(tm.aksen2, .85) : hexA(tm.aksen, .85); rr(c, x + w * (.06 + i * .09), y + h * .85 - bh, w * .06, bh, 4); c.fill(); });
    kaca(c, x + w * .62, y + h * .22, w * .33, h * .25, 8, tm); font(c, h * .055, 600); c.fillStyle = tm.teks; c.fillText('Omzet hari ini', x + w * .65, y + h * .3); font(c, h * .08, 700, true); c.fillText('Rp' + (2.4 + (t % 5) * .1).toFixed(1).replace('.', ',') + 'jt', x + w * .65, y + h * .41);
    c.restore(); c.fillStyle = '#2a2350'; rr(c, x - w * .08, y + h + 10, w * 1.16, h * .06, 6); c.fill();
  }

  /* ---------- Penggambar 5 adegan ---------- */
  function gambar(c, W, H, o, tGlobal) {
    var tm = o.tema === 'custom' && o.warna ? Object.assign({}, TEMA.aurora, { aksen: o.warna, aksen2: o.warna }) : (TEMA[o.tema] || TEMA.aurora);
    var dur = DURASI[o.durasi] || DURASI[20], total = dur.reduce(function (a, b) { return a + b; }, 0), t = Math.max(0, Math.min(total - .001, tGlobal));
    var idx = 0, mulai = 0; while (idx < 4 && t >= mulai + dur[idx]) { mulai += dur[idx]; idx++; }
    var lt = t - mulai, ld = dur[idx], p = o.preset || {}, hs = o.hasil || {}, u = Math.min(W, H) / 100, lanskap = W > H * 1.2, kotak = !lanskap && H / W < 1.4;
    var nama = o.usaha || p.title || 'Aplikasi Anda', judul = function (s, px, y, warna, maks) { font(c, px, 700, true); c.fillStyle = warna || tm.teks; c.textAlign = lanskap ? 'left' : 'center'; var hh = teksBungkus(c, s, lanskap ? W * .06 : W / 2, y, lanskap ? W * .5 : W * .86, px * 1.15, maks || 3); c.textAlign = 'left'; return hh; };
    latar(c, W, H, tm, tGlobal);
    var masuk = function (d) { return ease((lt - d) / .5); };
    c.save();
    if (idx === 0) {   // 1. HOOK & MASALAH
      var k = memantul(lt / .6); c.globalAlpha = Math.min(1, lt / .3);
      pil(c, lanskap ? W * .06 : W / 2, H * .1, '⚠ MASALAH', u * 3.4, 'rgba(229,72,59,.9)', '#fff', !lanskap);
      c.save(); c.translate(0, (1 - k) * 40); judul(o.hook || p.headline_hook || 'Masih kerja manual?', u * (lanskap ? 6.4 : kotak ? 6.6 : 7.2), H * .24, tm.teks, 4); c.restore();
      (p.pain_points || []).slice(0, 3).forEach(function (s2, i) { var m = masuk(.6 + i * .45); if (m <= 0) return; c.globalAlpha = m;
        var bx = lanskap ? W * .06 : W * .08, by = H * (lanskap ? .55 : .56) + i * u * (kotak ? 10 : 11), bw = lanskap ? W * .5 : W * .84;
        kaca(c, bx + (1 - m) * -40, by, bw, u * (kotak ? 8 : 9), u * 2.5, tm); c.fillStyle = i % 2 ? '#F59E0B' : '#E5483B'; c.beginPath(); c.arc(bx + u * 4 + (1 - m) * -40, by + u * 4.5, u * 1.3, 0, 6.28); c.fill();
        font(c, u * 3.2, 600); c.fillStyle = tm.teks; teksBungkus(c, s2, bx + u * 7.5 + (1 - m) * -40, by + u * 5.4, bw - u * 10, u * 3.6, 2); });
      if (lanskap) { ['🧾', '📒', '💬'].forEach(function (e, i) { font(c, u * 10, 400); c.globalAlpha = .8; c.fillText(e, W * (.68 + i * .09) + Math.sin(tGlobal * 2 + i) * 10, H * (.4 + (i % 2) * .2) + Math.cos(tGlobal * 2 + i) * 10); }); }
    } else if (idx === 1) {   // 2. DAMPAK BEFORE → AFTER
      pil(c, lanskap ? W * .06 : W / 2, H * .08, 'SEBELUM → SESUDAH', u * 3.2, hexA(tm.aksen, .9), '#fff', !lanskap);
      judul('Kenapa harus sekarang?', u * 6, H * .2, tm.teks, 2);
      (p.before_after || []).slice(0, 2).forEach(function (b, i) { var m = masuk(.3 + i * .5); if (m <= 0) return; c.globalAlpha = m;
        var y0 = H * (lanskap ? .36 : .34) + i * H * (lanskap ? .26 : .2), cw = (lanskap ? W * .42 : W * .4), gap = W * .04, x0 = lanskap ? W * .06 : W * .08, ch = H * (lanskap ? .2 : .15);
        kaca(c, x0 - (1 - m) * 30, y0, cw, ch, u * 3, tm); kaca(c, x0 + cw + gap + (1 - m) * 30, y0, cw, ch, u * 3, tm, .22);
        pil(c, x0 + u * 2 - (1 - m) * 30, y0 + u * 2, 'Sebelum', u * 2.4, 'rgba(229,72,59,.85)', '#fff'); pil(c, x0 + cw + gap + u * 2 + (1 - m) * 30, y0 + u * 2, 'Sesudah', u * 2.4, 'rgba(5,150,105,.95)', '#fff');
        font(c, u * 2.9, 600); c.fillStyle = tm.teks; teksBungkus(c, b.before, x0 + u * 2, y0 + u * 10, cw - u * 4, u * 3.4, 3); font(c, u * 2.9, 700); teksBungkus(c, b.after, x0 + cw + gap + u * 2, y0 + u * 10, cw - u * 4, u * 3.4, 3); });
      var m2 = masuk(1.4); if (m2 > 0) { c.globalAlpha = m2; var by = H * (lanskap ? .9 : .82), bw = lanskap ? W * .88 : W * .84, bx = lanskap ? W * .06 : W * .08; font(c, u * 2.6, 600); c.fillStyle = tm.teks; c.fillText('Waktu kerja', bx, by - u * 1.5);
        c.fillStyle = 'rgba(229,72,59,.8)'; rr(c, bx, by, bw * m2, u * 2.6, u * 1.3); c.fill(); c.fillStyle = hexA(tm.aksen, .95); rr(c, bx, by + u * 4, bw * .25 * m2, u * 2.6, u * 1.3); c.fill(); font(c, u * 2.4, 700); c.fillStyle = tm.teks; c.fillText('-75%', bx + bw * .25 * m2 + u * 2, by + u * 6); }
    } else if (idx === 2) {   // 3. TUJUAN & SOLUSI
      var sapu = ease(lt / .7); c.fillStyle = hexA(tm.aksen, .25 * (1 - sapu)); c.fillRect(0, 0, W * sapu, H);
      var mk = memantul(Math.max(0, lt - .2) / .6); c.save(); c.translate(W / 2, H * (lanskap ? .3 : .28)); c.scale(mk, mk);
      c.fillStyle = tm.aksen; c.shadowColor = tm.aksen; c.shadowBlur = 30; c.beginPath(); c.arc(0, -u * 9, u * 7, 0, 6.28); c.fill(); c.shadowBlur = 0; font(c, u * 7, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('✦', 0, -u * 6.6);
      font(c, u * (lanskap ? 6 : 6.4), 700, true); c.fillStyle = tm.teks; teksBungkus(c, nama, 0, u * 5, W * .84, u * 7, 2); c.restore(); c.textAlign = 'left';
      font(c, u * 2.8, 500); c.fillStyle = tm.teks; c.globalAlpha = masuk(.6); c.textAlign = 'center'; c.fillText('Cocok untuk: ' + (p.target_audience || ''), W / 2, H * (lanskap ? .55 : .5)); c.textAlign = 'left';
      (p.app_goals || []).slice(0, 3).forEach(function (g, i) { var m = masuk(.8 + i * .3); if (m <= 0) return; c.globalAlpha = m; c.save(); c.translate(0, (1 - m) * 20);
        if (lanskap) pil(c, W * (.2 + i * .3), H * .62, '✓ ' + g, u * 2.5, 'rgba(255,255,255,.16)', tm.teks, true); else pil(c, W / 2, H * (.56 + i * .075), '✓ ' + g, u * 2.7, 'rgba(255,255,255,.16)', tm.teks, true); c.restore(); });
      var badges = [PLATFORM_LBL(p.platform_slug)].concat((hs.lines || []).map(function (l) { return l.badge; }).filter(Boolean)).slice(0, 4), mb = masuk(1.8);
      if (mb > 0) { c.globalAlpha = mb; var tot = 0; font(c, u * 2.4, 700); badges.forEach(function (b) { tot += c.measureText(b).width + u * 5.4; }); var bx = W / 2 - tot / 2; badges.forEach(function (b) { bx += pil(c, bx, H * (lanskap ? .78 : .82), b, u * 2.4, hexA(tm.aksen2, .85), '#fff') + u * 1.6; }); }
    } else if (idx === 3) {   // 4. SIMULASI PENGGUNAAN
      pil(c, lanskap ? W * .06 : W / 2, H * .05, 'CARA PAKAI', u * 3, hexA(tm.aksen, .9), '#fff', !lanskap);
      var phW = lanskap ? H * .38 : (kotak ? W * .38 : W * .52), phH = phW * 2.05, phX = lanskap ? W * .62 : W / 2 - phW / 2, phY = lanskap ? H * .1 : H * (kotak ? .12 : .11);
      if (kotak && !lanskap) { phH = H * .62; phW = phH / 2.05; phX = W * .58; phY = H * .14; laptop(c, W * .07, H * .22, W * .45, W * .45 * .62, tm, lt, p.mockup_template); }
      if (lanskap) laptop(c, W * .08, H * .2, W * .42, W * .42 * .6, tm, lt, p.mockup_template);
      hp(c, phX, phY, phW, Math.min(phH, H * .72), tm, lt, p.mockup_template);
      var langkah = p.usage_steps || [], aktif = Math.min(langkah.length - 1, Math.floor(lt / (ld / Math.max(1, langkah.length))));
      var ly = lanskap ? H * .82 : H * .88;
      langkah.slice(0, 3).forEach(function (st, i) { var on = i === aktif, x = lanskap ? W * .06 + i * W * .17 : W * (.08 + i * .3), lw = lanskap ? W * .16 : W * .27;
        c.globalAlpha = on ? 1 : .55; kaca(c, x, ly, lw, u * 9, u * 2.4, tm, on ? .3 : .1); c.fillStyle = on ? tm.aksen : 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x + u * 3.4, ly + u * 4.5, u * 2.2, 0, 6.28); c.fill();
        font(c, u * 2.4, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(st.step, x + u * 3.4, ly + u * 5.3); c.textAlign = 'left'; font(c, u * 2.3, 600); c.fillStyle = tm.teks; teksBungkus(c, st.title, x + u * 6.6, ly + u * 5.2, lw - u * 7.5, u * 2.6, 2); });
    } else {   // 5. PENAWARAN & CTA
      var m = masuk(0);
      pil(c, W / 2, H * .08, '🔥 EARLY BIRD -' + (hs.diskonPct || 0) + '%', u * 3.2, 'rgba(229,72,59,.92)', '#fff', true);
      c.textAlign = 'center'; font(c, u * 3, 600); c.fillStyle = tm.teks; c.globalAlpha = m; c.fillText(hs.model === 'saas' ? 'Biaya setup' : 'Total investasi', W / 2, H * .22);
      if (hs.diskon) { font(c, u * 4.2, 600); var sN = CC.harga.rupiah(hs.normal), wN = c.measureText(sN).width; c.fillStyle = 'rgba(252,165,165,.95)'; c.fillText(sN, W / 2, H * .3); c.strokeStyle = '#FCA5A5'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2 - wN / 2, H * .3 - u * 1.4); c.lineTo(W / 2 - wN / 2 + wN * ease(lt / .6), H * .3 - u * 1.4); c.stroke(); }
      var kk = memantul(Math.max(0, lt - .4) / .6); c.save(); c.translate(W / 2, H * .42); c.scale(kk, kk); font(c, u * (lanskap ? 9 : 9.5), 700, true); c.fillStyle = tm.teks; c.shadowColor = tm.aksen; c.shadowBlur = 24; c.fillText(CC.harga.rupiah(hs.deal || 0), 0, 0); c.shadowBlur = 0; c.restore();
      font(c, u * 2.8, 600); c.fillStyle = tm.teks; c.fillText('±' + (hs.weeks || 1) + ' minggu pengerjaan • Garansi bug ' + (o.garansi || 30) + ' hari', W / 2, H * .5);
      if (hs.monthly) c.fillText('+ ' + CC.harga.rupiah(hs.monthly) + '/bulan', W / 2, H * .55);
      var mb2 = masuk(.9); c.globalAlpha = mb2; var bw2 = Math.min(W * .8, u * 70), by2 = H * (lanskap ? .62 : .62);
      c.fillStyle = '#25D366'; c.shadowColor = '#25D366'; c.shadowBlur = 20; rr(c, W / 2 - bw2 / 2, by2, bw2, u * 9, u * 4.5); c.fill(); c.shadowBlur = 0;
      font(c, u * 3.6, 700, true); c.fillStyle = '#06341a'; c.fillText('💬 Chat WhatsApp Sekarang', W / 2, by2 + u * 5.8);
      font(c, u * 2.6, 600); c.fillStyle = tm.teks; c.globalAlpha = masuk(1.3); c.fillText('Hitung estimasi gratis di ' + (o.website || 'apmdigital.netlify.app'), W / 2, by2 + u * 15);
      font(c, u * 3, 700, true); c.fillText(o.brand || 'APM Digital / Kingprofit Digital', W / 2, H * .88); c.textAlign = 'left';
    }
    c.restore(); c.globalAlpha = 1;
    if (o.logo && o.logo.complete && o.logo.naturalWidth) { var lw2 = u * 12, lh2 = lw2 * o.logo.naturalHeight / o.logo.naturalWidth; c.globalAlpha = .95; c.drawImage(o.logo, W - lw2 - u * 3, u * 3, lw2, lh2); c.globalAlpha = 1; }
    if (o.watermark) { font(c, u * 2.2, 700); c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'right'; c.fillText(o.watermark, W - u * 2.5, H - u * 2.5); c.textAlign = 'left';
      if (o.watermark === 'DEMO') { c.save(); c.translate(W / 2, H / 2); c.rotate(-.5); font(c, u * 16, 700, true); c.fillStyle = 'rgba(255,255,255,.08)'; c.textAlign = 'center'; c.fillText('DEMO', 0, 0); c.restore(); } }
    var pr = t / total; c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(0, H - 4, W, 4); c.fillStyle = tm.aksen; c.fillRect(0, H - 4, W * pr, 4);
    return { adegan: idx, total: total };
  }
  function PLATFORM_LBL(s) { return { landing: 'Landing Page', gas: 'Server Rp0 (GAS)', supabase: 'Supabase', pwa: 'PWA + Web', hybrid: 'Android & iOS', native: 'Native App' }[s] || 'Web App'; }

  /* ---------- Pemutar ---------- */
  function pemutar(canvas, opsi) {
    var o = Object.assign({ rasio: '9:16', durasi: 20, tema: 'aurora' }, opsi), c = canvas.getContext('2d'), raf = 0, t0 = 0, posisi = 0, self;
    function ukur() { var r = RASIO[o.rasio] || RASIO['9:16']; canvas.width = r[0]; canvas.height = r[1]; }
    function total() { return (DURASI[o.durasi] || DURASI[20]).reduce(function (a, b) { return a + b; }, 0); }
    function frame(now) {
      if (!self.jalan) return;
      posisi = (now - t0) / 1000;
      if (posisi >= total()) { if (self.rekaman) { self.jalan = false; gambarSaat(total() - .01); return; } t0 = now; posisi = 0; }
      gambarSaat(posisi); raf = requestAnimationFrame(frame);
    }
    function gambarSaat(t) { var info = gambar(c, canvas.width, canvas.height, o, t); if (self.saatProgres) self.saatProgres(t / info.total); if (self.saatAdegan && info.adegan !== self._adegan) { self._adegan = info.adegan; self.saatAdegan(info.adegan); } }
    ukur();
    self = {
      jalan: false, rekaman: false, _adegan: -1,
      main: function () { if (this.jalan) return; this.jalan = true; t0 = performance.now() - posisi * 1000; raf = requestAnimationFrame(frame); },
      jeda: function () { this.jalan = false; cancelAnimationFrame(raf); },
      hentikan: function () { this.jeda(); },
      ke: function (detik) { posisi = Math.max(0, Math.min(total() - .01, detik)); t0 = performance.now() - posisi * 1000; gambarSaat(posisi); },
      keAdegan: function (i) { var d = DURASI[o.durasi] || DURASI[20], s = 0; for (var k = 0; k < i; k++) s += d[k]; this.ke(s + .05); },
      set: function (baru) { var ubahUkuran = baru.rasio && baru.rasio !== o.rasio; Object.assign(o, baru); if (ubahUkuran) ukur(); if (!this.jalan) gambarSaat(posisi); },
      opsi: function () { return o; }, total: total,
      rekam: function () {
        var s = this; if (!canvas.captureStream || !window.MediaRecorder) return Promise.reject(new Error('Browser ini belum mendukung rekam video. Gunakan unduh PNG carousel.'));
        var tipe = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0];
        if (!tipe) return Promise.reject(new Error('Format video tidak didukung browser ini.'));
        return new Promise(function (ok, gagal) {
          var stream = canvas.captureStream(30), rec = new MediaRecorder(stream, { mimeType: tipe, videoBitsPerSecond: 5000000 }), potong = [];
          rec.ondataavailable = function (e) { if (e.data.size) potong.push(e.data); };
          rec.onstop = function () { s.rekaman = false; ok({ blob: new Blob(potong, { type: tipe.split(';')[0] }), ext: tipe.indexOf('mp4') > -1 ? 'mp4' : 'webm' }); };
          rec.onerror = function (e) { s.rekaman = false; gagal(e.error || new Error('Perekaman gagal')); };
          s.jeda(); posisi = 0; s.rekaman = true; gambarSaat(0); rec.start(250); s.main();
          setTimeout(function () { s.jeda(); try { rec.stop(); } catch (e) { } stream.getTracks().forEach(function (tr) { tr.stop(); }); }, total() * 1000 + 300);
        });
      },
      slidePng: function (lebar) {   // 5 PNG, adegan diambil saat animasi sudah lengkap
        var d = DURASI[o.durasi] || DURASI[20], s = 0, r = RASIO[o.rasio], skala = (lebar || 1080) / r[0], out = [];
        for (var i = 0; i < 5; i++) { var oc = document.createElement('canvas'); oc.width = Math.round(r[0] * skala); oc.height = Math.round(r[1] * skala); var cx = oc.getContext('2d'); cx.scale(skala, skala);
          gambar(cx, r[0], r[1], o, s + d[i] * (i === 3 ? .55 : .9)); s += d[i]; out.push(oc); }
        return out;
      }
    };
    gambarSaat(0);
    return self;
  }

  /* Mini mockup berulang untuk HP di halaman sambutan */
  function putarMini(canvas, preset, harga) {
    var c = canvas.getContext('2d'), tm = TEMA.aurora, mulai = performance.now();
    function f(now) {
      if (!document.body.contains(canvas)) return;
      var t = (now - mulai) / 1000; c.clearRect(0, 0, canvas.width, canvas.height);
      var g = c.createLinearGradient(0, 0, 0, canvas.height); g.addColorStop(0, tm.b); g.addColorStop(1, tm.a); c.fillStyle = g; c.fillRect(0, 0, canvas.width, canvas.height);
      (MOCKUP[preset.mockup_template] || MOCKUP.pos_cafe)(c, 0, 10, canvas.width, canvas.height - 10, t, tm);
      if (!document.documentElement.classList.contains('lite')) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  return { pemutar: pemutar, putarMini: putarMini, TEMA: TEMA, RASIO: RASIO, DURASI: DURASI, NAMA_ADEGAN: NAMA_ADEGAN };
})();

/* =====================================================================
 * HALAMAN STUDIO IKLAN
 * ===================================================================== */
Router.daftar('studio', { shell: true, judul: 'Studio Iklan', muat: function () { return [['pub.boot', {}], [Sesi.owner() ? 'admin.quotes' : 'quote.mine', {}]]; }, render: function (ctx) {
  return Promise.all([Pub.siap(), Q(Sesi.owner() ? 'admin.quotes' : 'quote.mine', {})]).then(function (hs) {
    var d = hs[0], quotes = hs[1], s = d.set, me = Sesi.me, owner = Sesi.ownerAsli();
    var kalk = null; try { kalk = JSON.parse(sessionStorage.getItem('apm_kalk') || 'null'); } catch (e) { }
    var q = ctx.q.kode ? quotes.filter(function (x) { return x.code === ctx.q.kode; })[0] : null;
    var slug = ctx.q.preset || (q && q.preset_slug) || (kalk && kalk.preset_slug) || d.presets[0].slug;
    var hasilDari = function (pr) {
      if (q && q.preset_slug === pr.slug) return q.result;
      if (kalk && kalk.preset_slug === pr.slug && kalk.input) return CC.harga.hitung(kalk.input, Pub.katalog(), s);
      return CC.harga.hitung({ platform: pr.platform_slug, tier: pr.tier_level, model: pr.commercial_model, modules: pr.default_modules, bufferPct: pr.extra_buffer_pct }, Pub.katalog(), s);
    };
    var preset = Pub.preset(slug) || d.presets[0], hasil = hasilDari(preset);
    var st = { rasio: '9:16', durasi: 20, tema: 'aurora', usaha: (q && q.business_name !== '-' ? q.business_name : '') || (kalk && kalk.usaha) || '', watermark: owner ? false : (me.is_demo ? 'DEMO' : 'Powered by APM Digital'), hook: '' };
    var kuota = (Sesi.boot && Sesi.boot.kuota) || {};
    ctx.el.innerHTML = UI.atas('Studio Iklan', 'Iklan bergerak 5 scene otomatis dari preset & fitur yang Anda pilih.', '<button class="btn btn-garis btn-kecil" data-simpan>' + ic('bookmark', 'kecil') + ' Simpan</button>') +
      '<div class="studio"><div><div class="kaca panggung-iklan"><div class="bingkai-iklan" data-bingkai><canvas data-iklan></canvas></div>' +
      '<div class="pemutar-v kaca-terang"><button class="gelembung" data-mundur aria-label="Adegan sebelumnya">' + ic('skip-back') + '</button><button class="gelembung aktif" data-putar aria-label="Putar atau jeda">' + ic('pause') + '</button>' +
      '<div class="jalur"><i data-progres></i></div><button class="gelembung" data-maju aria-label="Adegan berikutnya">' + ic('skip-forward') + '</button><button class="gelembung" data-ulang aria-label="Ulang">' + ic('rotate-ccw') + '</button></div></div>' +
      '<div class="adegan-strip">' + Studio.NAMA_ADEGAN.map(function (n, i) { return '<button data-adegan="' + i + '">' + (i + 1) + '. ' + n + '</button>'; }).join('') + '</div>' +
      '<div class="kaca panel" style="margin-top:16px"><div class="baris antara"><h3 style="font-size:17px">' + ic('file-text') + ' Teks pendamping</h3><button class="btn btn-garis btn-kecil" data-salin-semua>' + ic('copy', 'kecil') + ' Salin semua</button></div><div data-teks class="grid2" style="margin-top:12px"></div></div>' +
      '<div class="kaca panel" style="margin-top:16px"><div class="baris antara bungkus"><h3 style="font-size:17px">' + ic('wand-2') + ' AI Copywriter</h3><div class="segmen" data-gaya><button class="aktif" data-v="bisnis">Bisnis</button><button data-v="santai">Santai UMKM</button><button data-v="daerah">Daerah</button></div></div>' +
      '<p class="redup kecil">Buat 3 hook 3 detik, caption iklan (PAS), naskah voice-over & sudut audiens. ' + (owner ? 'Tanpa batas.' : 'Sisa kuota: <b data-sisa-ai>' + Math.max(0, (kuota.ai || 0) - (kuota.aiPakai || 0)) + '</b>.') + '</p>' +
      '<button class="btn btn-ajaib" data-ai>' + ic('sparkles') + ' Generate Variasi Copy</button><div data-hasil-ai style="margin-top:14px"></div></div></div>' +
      '<aside class="kolom"><div class="kaca panel"><div class="medan"><label>Preset proyek</label><select data-preset>' + d.presets.map(function (p) { return '<option value="' + h(p.slug) + '"' + (p.slug === preset.slug ? ' selected' : '') + '>' + h(p.title) + '</option>'; }).join('') + '</select></div>' +
      (quotes.length ? '<div class="medan"><label>Atau dari proposal</label><select data-proposal><option value="">— pilih proposal —</option>' + quotes.map(function (x) { return '<option value="' + h(x.code) + '"' + (q && q.code === x.code ? ' selected' : '') + '>' + h(x.code + ' · ' + x.project_title) + '</option>'; }).join('') + '</select></div>' : '') +
      UI.medan('usaha', 'Nama aplikasi / usaha di iklan', { nilai: st.usaha, ph: 'Contoh: Kopi Senja App' }) +
      '<label class="redup kecil tebal">Rasio</label><div class="segmen" data-rasio style="margin:6px 0 14px">' + ['9:16', '4:5', '1:1', '16:9'].map(function (r) { return '<button data-v="' + r + '"' + (r === st.rasio ? ' class="aktif"' : '') + '>' + r + '</button>'; }).join('') + '</div>' +
      '<label class="redup kecil tebal">Durasi</label><div class="segmen" data-durasi style="margin:6px 0 14px">' + [15, 20, 30].map(function (r) { return '<button data-v="' + r + '"' + (r === st.durasi ? ' class="aktif"' : '') + '>' + r + ' dtk</button>'; }).join('') + '</div>' +
      '<label class="redup kecil tebal">Tema</label><div class="baris" style="margin:6px 0 14px">' + Object.keys(Studio.TEMA).map(function (k) { var tt = Studio.TEMA[k]; return '<button class="swatch' + (k === st.tema ? ' aktif' : '') + '" data-tema="' + k + '" title="' + h(tt.label) + '" style="background:linear-gradient(135deg,' + tt.a + ',' + tt.aksen + ')"></button>'; }).join('') +
      '<label class="swatch" title="Warna kustom" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);position:relative"><input type="color" data-warna value="#7B5CE0" style="opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer"></label></div>' +
      '<div class="medan"><label>Logo (opsional)</label><input type="file" accept="image/*" data-logo></div>' +
      (owner ? '<label class="baris" style="margin-bottom:6px"><span class="saklar"><input type="checkbox" data-wm><span></span></span> Watermark "Powered by APM Digital"</label>' : '<p class="redup kecil">' + ic('info', 'kecil') + ' Watermark: ' + h(st.watermark) + '</p>') + '</div>' +
      '<div class="kaca panel"><h3 style="font-size:16px;margin-bottom:10px">' + ic('download') + ' Ekspor</h3><button class="btn btn-utama btn-blok" data-png>' + ic('image') + ' Unduh 5 Slide PNG</button>' +
      '<button class="btn btn-garis btn-blok" data-video style="margin-top:10px">' + ic('video') + ' Rekam Video</button><p class="redup kecil" style="margin-top:10px">Video direkam langsung di browser (WebM/MP4) sesuai durasi. Di iPhone, gunakan PNG bila video tidak tersedia.' + (!owner ? ' Sisa kuota ekspor: <b data-sisa-ekspor>' + Math.max(0, (kuota.ekspor || 0) - (kuota.eksporPakai || 0)) + '</b>.' : '') + '</p></div></aside></div>';

    var cv = $('[data-iklan]', ctx.el), pl, logo = null;
    function opsiPemutar() { return { preset: preset, hasil: hasil, rasio: st.rasio, durasi: st.durasi, tema: st.tema, warna: st.warna, usaha: st.usaha, watermark: st.watermark, hook: st.hook, logo: logo, brand: s.brand_name, website: s.website_url, garansi: s.garansi_hari }; }
    function bingkai() { var r = Studio.RASIO[st.rasio], b = $('[data-bingkai]', ctx.el), maxH = innerWidth < 700 ? 480 : 560, maxW = Math.min(innerWidth - 120, 640), skala = Math.min(maxH / r[1], maxW / r[0]); b.style.width = Math.round(r[0] * skala) + 'px'; b.style.height = Math.round(r[1] * skala) + 'px'; }
    function teksPendamping() {
      var blok = [['Tujuan aplikasi', preset.app_goals.join('\n• ')], ['Masalah yang diselesaikan', preset.pain_points.join('\n• ')], ['Langkah penggunaan', preset.usage_steps.map(function (u) { return u.step + '. ' + u.title + ' — ' + u.desc; }).join('\n')], ['Cocok untuk', preset.target_audience + '\nEstimasi ' + rp(hasil.deal) + ' • ±' + hasil.weeks + ' minggu']];
      $('[data-teks]', ctx.el).innerHTML = blok.map(function (b) { return '<div class="kaca-gelap panel-sm" style="border-radius:16px"><b>' + h(b[0]) + '</b><p class="redup kecil" style="white-space:pre-line;margin:6px 0 0">' + (b[0].indexOf('Langkah') < 0 && b[0].indexOf('Cocok') < 0 ? '• ' : '') + h(b[1]) + '</p></div>'; }).join('');
      ctx._teks = blok.map(function (b) { return b[0].toUpperCase() + ':\n' + (b[0].indexOf('Langkah') < 0 && b[0].indexOf('Cocok') < 0 ? '• ' : '') + b[1]; }).join('\n\n');
    }
    function gantiPreset(p, hasilBaru) { preset = p; hasil = hasilBaru || hasilDari(p); st.hook = ''; pl.set(opsiPemutar()); teksPendamping(); $('[data-hasil-ai]', ctx.el).innerHTML = ''; }
    ctx.nanti(function () {
      bingkai(); pl = Studio.pemutar(cv, opsiPemutar());
      pl.saatProgres = function (t) { var p = $('[data-progres]', ctx.el); if (p) p.style.height = (t * 100) + '%'; };
      pl.saatAdegan = function (i) { $$('[data-adegan]', ctx.el).forEach(function (b) { b.classList.toggle('aktif', +b.dataset.adegan === i); }); };
      pl.main(); teksPendamping();
      var lepas = function () { pl.hentikan(); window.removeEventListener('hashchange', lepas); }; window.addEventListener('hashchange', lepas);
      window.addEventListener('resize', debounce(function () { if (document.body.contains(cv)) bingkai(); }, 200));
    });
    var segmen = function (sel, kunci, ubah) { ctx.on('click', sel + ' button', function (e, b) { $$(sel + ' button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); st[kunci] = kunci === 'durasi' ? +b.dataset.v : b.dataset.v; if (ubah) ubah(); }); };
    segmen('[data-rasio]', 'rasio', function () { pl.set({ rasio: st.rasio }); bingkai(); });
    segmen('[data-durasi]', 'durasi', function () { pl.set({ durasi: st.durasi }); pl.ke(0); });
    segmen('[data-gaya]', 'gaya');
    ctx.on('click', '[data-tema]', function (e, b) { $$('[data-tema]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); st.tema = b.dataset.tema; pl.set({ tema: st.tema }); });
    ctx.on('input', '[data-warna]', function (e, i) { $$('[data-tema]', ctx.el).forEach(function (x) { x.classList.remove('aktif'); }); st.tema = 'custom'; st.warna = i.value; pl.set({ tema: 'custom', warna: i.value }); });
    ctx.on('input', '[name=usaha]', debounce(function (e, i) { st.usaha = i.value.trim(); pl.set({ usaha: st.usaha }); }, 200));
    ctx.on('change', '[data-preset]', function (e, sel) { q = null; var p = Pub.preset(sel.value); if (p) gantiPreset(p); });
    ctx.on('change', '[data-proposal]', function (e, sel) { var x = quotes.filter(function (y) { return y.code === sel.value; })[0]; if (!x) return; q = x; var p = Pub.preset(x.preset_slug) || preset; if (x.business_name && x.business_name !== '-') { st.usaha = x.business_name; $('[name=usaha]', ctx.el).value = st.usaha; } gantiPreset(p, x.result); $('[data-preset]', ctx.el).value = p.slug; });
    ctx.on('change', '[data-logo]', function (e, i) { var f = i.files[0]; if (!f) return; var img = new Image(); img.onload = function () { logo = img; pl.set({ logo: img }); }; img.src = URL.createObjectURL(f); });
    ctx.on('change', '[data-wm]', function (e, i) { st.watermark = i.checked ? 'Powered by APM Digital' : false; pl.set({ watermark: st.watermark }); });
    ctx.on('click', '[data-putar]', function (e, b) { if (pl.jalan) { pl.jeda(); b.innerHTML = ic('play'); b.classList.remove('aktif'); } else { pl.main(); b.innerHTML = ic('pause'); b.classList.add('aktif'); } });
    ctx.on('click', '[data-ulang]', function () { pl.ke(0); });
    ctx.on('click', '[data-adegan]', function (e, b) { pl.keAdegan(+b.dataset.adegan); });
    ctx.on('click', '[data-maju]', function () { pl.keAdegan(Math.min(4, (pl._adegan || 0) + 1)); });
    ctx.on('click', '[data-mundur]', function () { pl.keAdegan(Math.max(0, (pl._adegan || 0) - 1)); });
    ctx.on('click', '[data-salin-semua]', function () { salin(ctx._teks || ''); });
    ctx.on('click', '[data-ai]', function (e, b) {
      var badges = (hasil.lines || []).map(function (l) { return l.badge; }).filter(Boolean);
      UI.aksi(b, T('ai.copy', { preset_slug: preset.slug, usaha: st.usaha, gaya: st.gaya || 'bisnis', badges: badges })).then(function (r) {
        if (r.sisa !== null && r.sisa !== undefined) { var el = $('[data-sisa-ai]', ctx.el); if (el) el.textContent = r.sisa; }
        $('[data-hasil-ai]', ctx.el).innerHTML = '<div class="redup kecil" style="margin-bottom:8px">' + (r.sumber === 'ai' ? ic('sparkles', 'kecil') + ' Dibuat oleh AI' : ic('info', 'kecil') + ' Template cadangan (kunci AI belum dipasang / kuota AI habis)') + ' — klik hook untuk dipakai di Scene 1</div>' +
          '<div class="kolom">' + r.hooks.map(function (x) { return '<div class="kartu-hook" data-hook="' + h(x) + '">' + h(x) + '</div>'; }).join('') + '</div>' +
          [['Caption iklan', r.caption], ['Naskah voice-over', r.vo], ['Sudut audiens', r.angle]].map(function (b2) { return '<div class="kaca-gelap panel-sm" style="border-radius:16px;margin-top:10px"><div class="baris antara"><b>' + b2[0] + '</b><button class="btn btn-hantu btn-kecil" data-salin="' + h(b2[1]) + '">' + ic('copy', 'kecil') + '</button></div><p class="redup kecil" style="white-space:pre-line;margin:6px 0 0">' + h(b2[1]) + '</p></div>'; }).join('');
      }).catch(function () { });
    });
    ctx.on('click', '[data-hook]', function (e, b) { $$('[data-hook]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); st.hook = b.dataset.hook; pl.set({ hook: st.hook }); pl.keAdegan(0); });
    ctx.on('click', '[data-salin]', function (e, b) { salin(b.dataset.salin); });
    function izinEkspor() { return T('ad.exportTick', {}).then(function (r) { if (r.watermark && !st.watermark) { st.watermark = r.watermark; pl.set({ watermark: r.watermark }); } var el = $('[data-sisa-ekspor]', ctx.el); if (el && r.sisa !== undefined) el.textContent = r.sisa; return r; }); }
    ctx.on('click', '[data-png]', function (e, b) {
      UI.aksi(b, izinEkspor().then(function () {
        var slide = pl.slidePng(1080), nama = (st.usaha || preset.slug).replace(/[^a-z0-9]+/gi, '-').toLowerCase();
        return slide.reduce(function (pr, oc, i) { return pr.then(function () { return new Promise(function (ok) { oc.toBlob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nama + '-scene-' + (i + 1) + '.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); ok(); }, 350); }, 'image/png'); }); }); }, Promise.resolve());
      })).then(function () { toast('5 slide PNG diunduh', 'sukses'); }).catch(function () { });
    });
    ctx.on('click', '[data-video]', function (e, b) {
      if (!window.MediaRecorder || !cv.captureStream) return toast('Browser ini belum mendukung rekam video. Gunakan Unduh 5 Slide PNG.', 'peringatan');
      UI.aksi(b, izinEkspor().then(function (r) {
        if (r.maksDetik && st.durasi > r.maksDetik) { st.durasi = r.maksDetik; pl.set({ durasi: st.durasi }); $$('[data-durasi] button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', +x.dataset.v === st.durasi); }); }
        toast('Merekam ' + pl.total() + ' detik… biarkan tab ini tetap terbuka', 'info');
        return pl.rekam();
      })).then(function (hsl) { var a = document.createElement('a'); a.href = URL.createObjectURL(hsl.blob); a.download = (st.usaha || preset.slug).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '-iklan-' + st.rasio.replace(':', 'x') + '.' + hsl.ext; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); toast('Video iklan siap (' + hsl.ext.toUpperCase() + ')', 'sukses'); pl.main(); })
        .catch(function (er) { if (er && er.message && !er.code) toast(er.message, 'galat'); });
    });
    ctx.on('click', '[data-simpan]', function (e, b) {
      UI.aksi(b, T('ad.save', { preset_slug: preset.slug, quote_code: q ? q.code : '', ratio: st.rasio, duration: st.durasi, theme: st.tema, payload: { usaha: st.usaha, hook: st.hook, warna: st.warna } })).then(function () { toast('Konfigurasi iklan disimpan', 'sukses'); }).catch(function () { });
    });
  });
} });
