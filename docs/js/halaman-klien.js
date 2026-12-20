/* =====================================================================
 * APM Studio — PORTAL KLIEN: beranda, kalkulator, proposal saya,
 * tagihan & pembayaran, tersimpan, notifikasi, profil
 * ===================================================================== */

function kartuPreset(p, simpanan, hargaDeal) {
  var warna = ['#3DA5FF', '#D96AE6', '#E5483B', '#34D399'];
  return '<div class="kartu-preset tilt" data-preset="' + h(p.slug) + '" tabindex="0" role="button" aria-label="' + h(p.title) + '"><div class="sampul"><img src="' + gambarCover(p.cover) + '" alt="" loading="lazy">' +
    '<div class="reaksi">' + warna.map(function (c) { return '<i style="--c:' + c + '"></i>'; }).join('') + '</div>' +
    '<button class="gelembung simpan' + (simpanan ? ' aktif' : '') + '" data-simpan="' + h(p.slug) + '" aria-label="Simpan preset">' + ic('bookmark') + '</button>' +
    (hargaDeal ? '<span class="harga angka">' + rpPendek(hargaDeal) + '</span>' : '') + '</div><h4>' + h(p.title) + '</h4><p>' + h(p.category) + ' · ' + h(PLATFORM[p.platform_slug] || '') + '</p></div>';
}
function hargaPreset(p) { return CC.harga.hitung({ platform: p.platform_slug, tier: p.tier_level, model: p.commercial_model, modules: p.default_modules, bufferPct: p.extra_buffer_pct }, Pub.katalog(), Pub.data.set); }
function bukaPreviewPreset(p) {
  var hs = hargaPreset(p);
  var m = UI.modal('<div class="sampul" style="border-radius:20px;overflow:hidden;margin:-4px 0 14px;aspect-ratio:16/8"><img src="' + gambarCover(p.cover) + '" alt="" style="width:100%;height:100%;object-fit:cover"></div>' +
    '<span class="cip">' + h(p.category) + '</span><h3 style="margin-top:8px">' + h(p.title) + '</h3><p class="redup">' + h(p.headline_hook) + '</p>' +
    '<div class="grid2"><div><b class="kecil">Masalah</b><ul class="redup kecil" style="padding-left:18px">' + p.pain_points.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul></div>' +
    '<div><b class="kecil">Tujuan</b><ul class="redup kecil" style="padding-left:18px">' + p.app_goals.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul></div></div>' +
    '<b class="kecil">Cara pakai</b><div class="kolom" style="margin:8px 0 14px">' + p.usage_steps.map(function (u) { return '<div class="baris"><span class="cip">' + u.step + '</span><span class="kecil"><b>' + h(u.title) + '</b> — ' + h(u.desc) + '</span></div>'; }).join('') + '</div>' +
    '<div class="baris antara kaca-gelap panel-sm" style="border-radius:16px"><div><div class="redup kecil">Estimasi mulai</div><b class="angka" style="font-size:20px">' + rp(hs.deal) + '</b> <span class="redup kecil">±' + hs.weeks + ' mgg</span></div><span class="cip">' + h(TIER[p.tier_level]) + '</span></div>' +
    '<div class="baris bungkus" style="margin-top:16px"><a class="btn btn-utama" href="#/kalkulator?preset=' + h(p.slug) + '" data-tutup>' + ic('calculator') + ' Pakai di Kalkulator</a><a class="btn btn-ajaib" href="#/studio?preset=' + h(p.slug) + '" data-tutup>' + ic('clapperboard') + ' Lihat Iklan Bergerak</a>' +
    '<a class="btn btn-garis btn-kecil" href="#/p/' + h(p.slug) + '" data-tutup>' + ic('external-link', 'kecil') + ' Landing</a></div>', { lebar: false });
  return m;
}

/* ---------- BERANDA ---------- */
Router.daftar('app', { shell: true, judul: 'Beranda', muat: function () { return [['pub.boot', {}], ['quote.mine', {}], ['saved.list', {}]]; }, render: function (ctx) {
  return Promise.all([Pub.siap(), Q('quote.mine', {}), Q('saved.list', {})]).then(function (hs) {
    var d = hs[0], mine = hs[1], saved = hs[2], simpan = {}; saved.forEach(function (s) { if (s.type === 'preset') simpan[s.ref] = 1; });
    var kategori = ['Semua'].concat(d.presets.map(function (p) { return p.category; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    var aktif = HST.app.tag || 'Semua', cari = (ctx.q.cari || '').toLowerCase(), semua = HST.app.semua;
    var daftar = d.presets.filter(function (p) { return (aktif === 'Semua' || p.category === aktif) && (!cari || (p.title + ' ' + p.category + ' ' + p.target_audience).toLowerCase().indexOf(cari) > -1); });
    var top = d.presets.slice().sort(function (a, b) { return (b.is_featured - a.is_featured) || (b.sim_count - a.sim_count); })[0];
    var hargaTop = hargaPreset(top), me = Sesi.me;
    ctx.el.innerHTML = UI.atas('Halo, ' + h((me.nama || '').split(' ')[0]) + ' 👋', 'Pilih preset, sesuaikan fitur, lihat harga & iklannya hidup.', '<a href="#/kalkulator" class="btn btn-ajaib btn-kecil sembunyi-hp">' + ic('calculator', 'kecil') + ' Hitung Baru</a>') +
      '<div class="kutipan kaca-gelap" style="margin-bottom:18px">' + ic('sparkles', 'kecil') + ' <b>Tips hemat:</b> ingin aplikasi Android & iOS? PWA atau Flutter bisa menghemat 30–50% dibanding native. Backend GAS + Sheets = biaya server Rp0 untuk skala ringan.</div>' +
      '<section class="kaca trending kartu interaktif" data-preset="' + h(top.slug) + '" style="cursor:pointer"><div class="gbr"><img src="' + gambarCover(top.cover) + '" alt="" fetchpriority="high"></div><div class="isi">' +
      '<span class="label">What\'s hot · Trending</span><h3>' + h(top.title) + '</h3><span class="redup">On Top Trending · ' + h(top.target_audience) + '</span>' +
      '<div class="stat">' + ic('users', 'kecil') + ' Disimulasikan bulan ini: <b class="angka">' + (top.sim_count || 0).toLocaleString('id-ID') + '</b></div>' +
      '<div class="baris bungkus" style="margin-top:8px"><b class="angka" style="font-size:22px;font-family:var(--f-judul)">' + rp(hargaTop.deal) + '</b>' + (hargaTop.diskon ? '<s class="redup angka">' + rp(hargaTop.normal) + '</s>' : '') + '</div>' +
      '<div class="baris bungkus"><a class="btn btn-utama btn-kecil" href="#/kalkulator?preset=' + h(top.slug) + '">' + ic('calculator', 'kecil') + ' Hitung</a><a class="btn btn-garis btn-kecil" href="#/studio?preset=' + h(top.slug) + '">' + ic('play', 'kecil') + ' Iklan 5 Scene</a></div></div></section>' +
      '<div class="judul-seksi"><h2>Playlist Preset</h2><a href="#" data-semua>' + (semua ? 'Ringkas' : 'Show All') + ' ' + ic('chevron-right', 'kecil') + '</a></div>' +
      '<div class="baris bungkus" style="margin-bottom:14px">' + kategori.map(function (k) { return '<button class="tag' + (k === aktif ? ' aktif' : '') + '" data-tag="' + h(k) + '">' + h(k) + '</button>'; }).join('') + (cari ? '<span class="cip">' + ic('search', 'kecil') + ' "' + h(ctx.q.cari) + '" <a href="#/app">' + ic('x', 'kecil') + '</a></span>' : '') + '</div>' +
      (daftar.length ? '<div class="playlist geser stagger">' + (semua || cari ? daftar : daftar.slice(0, 4)).map(function (p) { return kartuPreset(p, simpan[p.slug], hargaPreset(p).deal); }).join('') + '</div>' : UI.kosong('Tidak ada preset', 'Coba kata kunci atau kategori lain.')) +
      '<div class="grid2" style="margin-top:8px"><div><div class="judul-seksi"><h2>Played · Terakhir</h2><a href="#/proposal">Semua ' + ic('chevron-right', 'kecil') + '</a></div><div class="kaca panel-sm">' +
      (mine.length ? mine.slice(0, 4).map(function (q) { var p = Pub.preset(q.preset_slug); return '<a class="terakhir" href="#/q/' + h(q.code) + '">' + (p ? '<img src="' + gambarCover(p.cover) + '" alt="">' : '<span class="mini">' + ic('file-text') + '</span>') + '<span style="flex:1;min-width:0"><b>' + h(q.project_title) + '</b><small>' + h(q.code) + ' · ' + relatif(q.created_at) + '</small></span>' + lencanaQuote(q, true) + '</a>'; }).join('')
        : UI.kosong('Belum ada simulasi', 'Pilih preset di atas lalu tekan Hitung.', '<a href="#/kalkulator" class="btn btn-utama btn-kecil">Mulai Hitung</a>')) + '</div></div>' +
      '<div><div class="judul-seksi"><h2>Tags · Platform</h2></div><div class="kaca panel"><div class="baris bungkus">' + Object.keys(PLATFORM).map(function (k) { return '<a class="tag" href="#/kalkulator?platform=' + k + '">' + h(PLATFORM[k]) + '</a>'; }).join('') + '</div>' +
      '<p class="redup kecil" style="margin-top:14px">Bingung bedanya? <b>Web App</b> dibuka di browser · <b>PWA</b> bisa di-install di HP · <b>APK</b> paket Android · <b>Native</b> dibuat khusus Android/iOS (paling mahal).</p></div></div></div>';
    ctx.on('click', '[data-tag]', function (e, b) { HST.app.tag = b.dataset.tag; Router.tampilkan({ diam: true }); });
    ctx.on('click', '[data-semua]', function (e) { e.preventDefault(); HST.app.semua = !HST.app.semua; Router.tampilkan({ diam: true }); });
    ctx.on('click', '[data-simpan]', function (e, b) { e.stopPropagation(); b.classList.toggle('aktif'); T('saved.toggle', { type: 'preset', ref: b.dataset.simpan }).then(function (r) { b.classList.toggle('aktif', r.aktif); toast(r.aktif ? 'Preset disimpan' : 'Dihapus dari tersimpan', 'sukses'); }).catch(function (er) { b.classList.toggle('aktif'); galatToast(er); }); });
    ctx.on('click', '[data-preset]', function (e, k) { if (e.target.closest('a,button')) return; bukaPreviewPreset(Pub.preset(k.dataset.preset)); });
    ctx.on('keydown', '[data-preset]', function (e, k) { if (e.key === 'Enter') bukaPreviewPreset(Pub.preset(k.dataset.preset)); });
  });
} });
var HST = { app: {}, proposal: {}, admin: {} };   // state filter per halaman (bertahan saat kembali ke menu)

/* ---------- KALKULATOR ---------- */
var Kalk = {
  st: null,
  baru: function (preset, d, me, q) {
    var st = { preset_slug: preset ? preset.slug : '', platform: preset ? preset.platform_slug : 'pwa', tier: preset ? preset.tier_level : 1, model: preset ? preset.commercial_model : 'custom', templateVarian: 'beli',
      modules: {}, fullIp: false, bufferPct: preset ? preset.extra_buffer_pct : 0, klien: { nama: me.is_demo ? '' : me.nama, usaha: me.is_demo ? '' : me.usaha, wa: me.wa || '', email: me.email || '' }, judul: preset ? preset.title : 'Proyek Custom', paham: false };
    (preset ? preset.default_modules : []).forEach(function (m) { st.modules[m.code] = m.qty || 1; });
    if (q && q.input) { var i = q.input; st.platform = i.platform; st.tier = i.tier; st.model = i.model; st.templateVarian = i.templateVarian || 'beli'; st.fullIp = !!i.fullIp; st.bufferPct = i.bufferPct || 0; st.modules = {}; (i.modules || []).forEach(function (m) { st.modules[m.code] = m.qty || 1; }); }
    return st;
  },
  input: function (st) { return { platform: st.platform, tier: st.tier, model: st.model, templateVarian: st.templateVarian, fullIp: st.fullIp, bufferPct: st.bufferPct,
    modules: Object.keys(st.modules).map(function (c) { return { code: c, qty: st.modules[c] }; }), overrideDiskonPct: st.overrideDiskonPct, overrideDeal: st.overrideDeal }; },
  simpanSesi: function () { var st = this.st; try { sessionStorage.setItem('apm_kalk', JSON.stringify({ preset_slug: st.preset_slug, input: this.input(st), usaha: st.klien.usaha })); } catch (e) { } }
};
Router.daftar('kalkulator', { shell: true, judul: 'Kalkulator', muat: function () { return [['pub.boot', {}]]; }, render: function (ctx) {
  var owner = Sesi.ownerAsli();
  return Promise.all([Pub.siap(), owner ? Q('admin.settings', {}) : null, owner ? Q('admin.users', {}) : null, ctx.q.dari ? Q(Sesi.owner() ? 'admin.quotes' : 'quote.mine', {}) : null]).then(function (hs) {
    var d = hs[0], s = d.set, me = Sesi.me, internal = {};
    if (hs[1]) hs[1].settings.forEach(function (x) { internal[x.key] = x.value; });
    var klienAkun = hs[2] ? hs[2].filter(function (u) { return u.role === 'member'; }) : [];
    var asal = ctx.q.dari && hs[3] ? hs[3].filter(function (x) { return x.code === ctx.q.dari; })[0] : null;
    var preset = Pub.preset(ctx.q.preset || (asal && asal.preset_slug) || '');
    var lanjut = !ctx.q.preset && !ctx.q.dari && !ctx.q.platform && Kalk.st;
    var st = Kalk.st = lanjut ? Kalk.st : Kalk.baru(preset, d, me, asal);
    if (ctx.q.platform && PLATFORM[ctx.q.platform]) { st.platform = ctx.q.platform; st.preset_slug = ''; st.judul = 'Proyek ' + PLATFORM[ctx.q.platform]; }
    var kat = Pub.katalog(), grup = {};
    d.modules.forEach(function (m) { (grup[m.category_label] = grup[m.category_label] || []).push(m); });
    var tierEdu = d.tiers.filter(function (t) { return t.platform_slug === st.platform && Number(t.tier_level) === Number(st.tier); })[0];

    ctx.el.innerHTML = UI.atas('Smart Estimator', 'Harga, termin & iklan berubah seketika saat Anda memilih fitur.', '<button class="btn btn-garis btn-kecil" data-banding>' + ic('sliders-horizontal', 'kecil') + ' <span class="sembunyi-hp">Bandingkan</span></button><button class="btn btn-hantu btn-kecil" data-reset>' + ic('rotate-ccw', 'kecil') + '</button>') +
      '<div class="kalk"><div>' +
      '<div class="kaca panel" style="margin-bottom:14px"><div class="grid2"><div class="medan"><label>Preset proyek</label><select data-preset><option value="">— Custom dari nol —</option>' + d.presets.map(function (p) { return '<option value="' + h(p.slug) + '"' + (p.slug === st.preset_slug ? ' selected' : '') + '>' + h(p.title) + '</option>'; }).join('') + '</select></div>' +
      UI.medan('judul', 'Judul proyek', { nilai: st.judul }) + '</div>' +
      '<label class="redup kecil tebal">Tipe platform</label><div class="baris bungkus" style="margin:8px 0 14px" data-platform>' + Object.keys(PLATFORM).map(function (k) { return '<button class="tag' + (k === st.platform ? ' aktif' : '') + '" data-v="' + k + '">' + h(PLATFORM[k]) + '</button>'; }).join('') + '</div>' +
      '<label class="redup kecil tebal">Tier skala</label><div style="margin:8px 0 10px"><div class="segmen" data-tier>' + [1, 2, 3, 4].map(function (t) { return '<button data-v="' + t + '"' + (t === Number(st.tier) ? ' class="aktif"' : '') + '>' + TIER[t] + '</button>'; }).join('') + '</div></div>' +
      '<div data-edu class="redup kecil">' + (tierEdu ? ic('info', 'kecil') + ' ' + h(tierEdu.platform_name + ' · ' + tierEdu.tier_label + ': ' + tierEdu.price_range_lbl + ' · ' + tierEdu.duration_lbl + ' — ' + tierEdu.edu_note) : '') + '</div></div>' +
      '<div class="kaca panel" style="margin-bottom:14px"><label class="redup kecil tebal">Model komersial</label><div class="pilih-kartu" style="margin-top:8px">' +
      [['custom', 'Proyek Custom', 'Berbasis modul + opsi Full IP'], ['template', 'Beli Putus / Template', 'Rp' + (s.template_price / 1000) + 'rb · Rebrand Rp' + (s.rebrand_price / 1e6).toString().replace('.', ',') + 'jt'], ['saas', 'Sewa Bulanan (SaaS)', 'Setup + ' + rpPendek(s.saas_monthly) + '/bln']].map(function (m) {
        return '<label><input type="radio" name="model" value="' + m[0] + '"' + (st.model === m[0] ? ' checked' : '') + '><b>' + m[1] + '</b><small>' + h(m[2]) + '</small></label>'; }).join('') + '</div>' +
      '<div data-opsi-model style="margin-top:12px"></div></div>' +
      '<div data-peringatan></div><div data-modul></div>' +
      '<div class="kaca panel"><h3 style="font-size:16px;margin-bottom:10px">' + ic('user') + ' Data ' + (owner ? 'klien' : 'Anda') + '</h3>' +
      (owner && klienAkun.length ? '<div class="medan"><label>Hubungkan ke akun klien (agar tagihan bisa diterbitkan)</label><select data-klien-akun><option value="">— tanpa akun —</option>' + klienAkun.map(function (u) { return '<option value="' + h(u.id) + '">' + h(u.nama + ' · ' + u.usaha) + '</option>'; }).join('') + '</select></div>' : '') +
      '<div class="grid2">' + UI.medan('k_nama', 'Nama', { nilai: st.klien.nama, ph: 'Nama lengkap' }) + UI.medan('k_usaha', 'Nama usaha', { nilai: st.klien.usaha, ph: 'Nama usaha / lembaga' }) +
      UI.medan('k_wa', 'WhatsApp (opsional)', { nilai: st.klien.wa, ph: '0812xxxxxxx' }) + UI.medan('k_email', 'Email (opsional)', { nilai: st.klien.email, tipe: 'email' }) + '</div>' +
      (owner ? '<details class="kaca-gelap panel-sm" style="border-radius:16px"><summary class="tebal" style="cursor:pointer">' + ic('key-round', 'kecil') + ' Override Owner (buffer, diskon, harga khusus)</summary><div class="grid3" style="margin-top:12px">' +
        UI.medan('o_buffer', 'Buffer %', { tipe: 'number', nilai: st.bufferPct }) + UI.medan('o_diskon', 'Diskon % (kosong = Early Bird)', { tipe: 'number', nilai: st.overrideDiskonPct === undefined ? '' : st.overrideDiskonPct }) +
        UI.medan('o_deal', 'Harga deal khusus (Rp)', { tipe: 'number', nilai: st.overrideDeal || '' }) + '</div>' + UI.medan('o_alasan', 'Alasan override (wajib bila override / di bawah tarif minimum)', { tipe: 'textarea', nilai: st.alasan || '' }) + '</details>' : '') + '</div>' +
      '</div><aside class="ringkas"><div class="kaca panel listrik" data-ringkas></div></aside></div>' +
      '<div class="bar-bawah"><div style="flex:1;min-width:0"><div class="tot" data-bar-total>Rp0</div><small data-bar-sub></small></div><button class="btn btn-garis btn-kecil" data-ke-ringkas aria-label="Lihat ringkasan">' + ic('eye', 'kecil') + '</button><button class="btn btn-wa btn-kecil" data-kirim-wa>' + ic('message-circle', 'kecil') + ' WA</button></div>';

    var hasil, pemutar = null, tab = 'biaya';
    function gambarModul() {
      $('[data-modul]', ctx.el).innerHTML = st.model !== 'custom' ? '<div class="kaca panel redup" style="margin-bottom:14px">' + ic('info', 'kecil') + ' Model ' + h(MODEL[st.model]) + ' memakai harga paket tetap — modul tidak dihitung terpisah.</div>' :
        Object.keys(grup).map(function (g, gi) {
          var mods = grup[g], jml = mods.filter(function (m) { return st.modules[m.code]; }).length;
          return '<details class="kaca grup-modul"' + (gi < 2 || jml ? ' open' : '') + '><summary>' + ic(['layers', 'package', 'message-circle', 'brain', 'smartphone', 'plus'][gi] || 'layers') + h(g) + ' <span class="cip">' + jml + '/' + mods.length + '</span>' + ic('chevron-down') + '</summary>' +
            mods.map(function (m) { var on = !!st.modules[m.code], cocok = !m.allowed_stacks || m.allowed_stacks.split(',').indexOf(st.platform) > -1;
              return '<div class="modul' + (on ? ' aktif' : '') + '" style="' + (cocok ? '' : 'opacity:.6') + '"><label class="saklar"><input type="checkbox" data-modul-kode="' + m.code + '"' + (on ? ' checked' : '') + ' aria-label="' + h(m.name) + '"><span></span></label>' +
                '<div><div class="nm">' + h(m.code) + ' · ' + h(m.name) + '</div><div class="ds">' + h(m.short_desc) + (cocok ? '' : ' <span class="lencana l-kuning">kurang cocok untuk ' + h(PLATFORM[st.platform]) + '</span>') + '</div>' +
                (m.is_qty_allowed && on ? '<div class="qty"><button type="button" data-qty="-1" data-kode="' + m.code + '" aria-label="Kurangi">' + ic('minus', 'kecil') + '</button><b>' + st.modules[m.code] + '</b><button type="button" data-qty="1" data-kode="' + m.code + '" aria-label="Tambah">' + ic('plus', 'kecil') + '</button></div>' : '') + '</div>' +
                '<div class="hg">' + rp(m.price_default) + (m.is_qty_allowed ? '<small>per item</small>' : '') + '<small>' + m.days_default + ' hari</small></div></div>'; }).join('') + '</details>';
        }).join('');
    }
    function gambarOpsiModel() {
      $('[data-opsi-model]', ctx.el).innerHTML = st.model === 'custom' ? '<label class="baris"><span class="saklar"><input type="checkbox" data-fullip' + (st.fullIp ? ' checked' : '') + '><span></span></span> Full IP Transfer (+' + s.full_ip_pct + '% — kode & hak cipta penuh milik Anda)</label>'
        : st.model === 'template' ? '<div class="segmen" data-varian><button data-v="beli"' + (st.templateVarian !== 'rebrand' ? ' class="aktif"' : '') + '>Beli putus ' + rpPendek(s.template_price) + '</button><button data-v="rebrand"' + (st.templateVarian === 'rebrand' ? ' class="aktif"' : '') + '>Rebrand ' + rpPendek(s.rebrand_price) + '</button></div>'
        : '<p class="redup kecil">Setup ' + rp(s.saas_setup) + ' sekali + ' + rp(s.saas_monthly) + '/bulan. Hosting & pembaruan termasuk.</p>';
    }
    function hitungUlang() {
      var t0 = performance.now();
      hasil = CC.harga.hitung(Kalk.input(st), kat, s);
      hasil.autoHapus.forEach(function (c) { delete st.modules[c]; $$('[data-modul-kode="' + c + '"]', ctx.el).forEach(function (i) { i.checked = false; i.closest('.modul').classList.remove('aktif'); }); });
      $('[data-peringatan]', ctx.el).innerHTML = hasil.peringatan.map(function (w, i) { return '<div class="peringatan-kotak ' + w.level + '">' + ic(w.level === 'info' ? 'info' : 'alert-triangle') + '<div>' + h(w.pesan) + (w.aksi ? '<div class="aksi">' + w.aksi.map(function (a, j) { return '<button class="btn btn-garis btn-kecil" data-aturan="' + i + ':' + j + '">' + h(a.label) + '</button>'; }).join('') + '</div>' : '') + '</div></div>'; }).join('');
      var mg = owner && internal.daily_rate_target ? CC.harga.margin(hasil, internal) : null;
      var r = $('[data-ringkas]', ctx.el), sudah = r.dataset.siap;
      if (!sudah) {
        r.dataset.siap = 1;
        r.innerHTML = '<div class="baris antara"><span class="redup kecil tebal">TOTAL INVESTASI</span><span data-lencana-diskon></span></div><div class="total" data-total>' + rp(0) + '</div><div class="coret kecil" data-normal></div>' +
          '<div class="redup kecil" data-sub style="margin-top:4px"></div><div class="segmen" style="margin:14px 0 10px" data-tab><button data-v="biaya" class="aktif">Ringkasan Biaya</button><button data-v="iklan">Preview Iklan</button></div>' +
          '<div data-isi-tab></div><div data-margin></div>' +
          '<label class="cek kotak-pihak3" style="margin-top:12px"><input type="checkbox" data-paham' + (st.paham ? ' checked' : '') + '><span><b>Saya paham</b> biaya pihak ketiga dibayar terpisah atas nama saya: domain/hosting, Supabase Pro, Google Play USD $25 (sekali), Apple USD $99/tahun, kuota API (WA/Maps/AI).</span></label>' +
          '<div class="kolom" style="margin-top:12px"><button class="btn btn-utama btn-blok" data-simpan>' + ic('file-text') + ' Simpan & Buat Proposal</button><div class="grid2" style="gap:8px"><button class="btn btn-garis btn-kecil" data-pdf>' + ic('file-down', 'kecil') + ' PDF</button><button class="btn btn-wa btn-kecil" data-kirim-wa>' + ic('message-circle', 'kecil') + ' Kirim WA</button></div></div>';
      }
      Efek.hitung($('[data-total]', r), hasil.deal);
      $('[data-normal]', r).textContent = hasil.diskon > 0 ? rp(hasil.normal) : '';
      $('[data-lencana-diskon]', r).innerHTML = hasil.diskonPct ? '<span class="lencana l-hijau">' + (st.overrideDiskonPct !== undefined && st.overrideDiskonPct !== '' ? 'Diskon' : 'Early Bird') + ' -' + hasil.diskonPct + '%</span>' : '';
      $('[data-sub]', r).textContent = (st.model === 'custom' ? hasil.lines.length + ' modul · ' + hasil.totalDays + ' hari kerja · ' : '') + '±' + hasil.weeks + ' minggu' + (hasil.monthly ? ' · + ' + rp(hasil.monthly) + '/bln' : '');
      $('[data-margin]', r).innerHTML = mg ? '<div class="strip-margin"><span class="lencana m-' + (mg.level === 'netral' ? 'kuning' : mg.level) + '">' + (mg.level === 'hijau' ? 'Aman' : mg.level === 'kuning' ? 'Tipis' : mg.level === 'merah' ? 'Di bawah target' : '—') + '</span><span>Tarif efektif <b class="angka">' + rp(mg.efektifPerHari) + '</b>/hari · target ' + rp(mg.target) + ' · surplus ' + rp(mg.surplus) + '</span><span class="cip" style="margin-left:auto">Khusus Owner</span></div>' : '';
      gambarTab();
      $('[data-bar-total]', ctx.el).textContent = rp(hasil.deal); $('[data-bar-sub]', ctx.el).textContent = '±' + hasil.weeks + ' minggu' + (hasil.diskonPct ? ' · hemat ' + rp(hasil.diskon) : '');
      if (pemutar) pemutar.set({ hasil: hasil, preset: presetIklan(), usaha: st.klien.usaha });
      Kalk.simpanSesi();
      if (window.__ukurKalk) window.__ukurKalk(performance.now() - t0);
    }
    function presetIklan() { var p = Pub.preset(st.preset_slug) || d.presets[0]; return Object.assign({}, p, { platform_slug: st.platform, title: st.judul || p.title }); }
    function gambarTab() {
      var w = $('[data-isi-tab]', ctx.el); if (!w) return;
      if (tab === 'biaya') {
        if (pemutar) { pemutar.hentikan(); pemutar = null; }
        w.innerHTML = '<div class="kolom" style="gap:4px;font-size:13px">' + (hasil.subtotal ? '<div class="baris antara"><span class="redup">Subtotal modul</span><b class="angka">' + rp(hasil.subtotal) + '</b></div>' : '') +
          (hasil.buffer ? '<div class="baris antara"><span class="redup">Buffer integrasi ' + hasil.bufferPct + '%</span><b class="angka">' + rp(hasil.buffer) + '</b></div>' : '') + (hasil.fullIp ? '<div class="baris antara"><span class="redup">Full IP ' + hasil.fullIpPct + '%</span><b class="angka">' + rp(hasil.fullIp) + '</b></div>' : '') +
          (hasil.diskon ? '<div class="baris antara"><span class="redup">Diskon ' + hasil.diskonPct + '%</span><b class="angka" style="color:#A7F3D0">−' + rp(hasil.diskon) + '</b></div>' : '') + (hasil.ppn ? '<div class="baris antara"><span class="redup">PPN ' + hasil.ppnPct + '%</span><b class="angka">' + rp(hasil.ppn) + '</b></div>' : '') + '</div>' +
          '<div class="termin">' + hasil.termin.map(function (t) { return '<div class="t"><span class="no">' + t.ke + '</span><span class="kecil">' + h(t.label) + ' <span class="redup">' + t.pct + '%</span></span><b class="angka kecil">' + rp(t.amount) + '</b></div>'; }).join('') + '</div>' +
          '<p class="redup kecil" style="margin:0">' + h(hasil.catatanModel) + (hasil.maintenance ? ' Saran maintenance/tahun: ' + rp(hasil.maintenance) + '.' : '') + '</p>';
      } else {
        if (!pemutar) {
          w.innerHTML = '<div class="bingkai-iklan" style="width:100%;max-width:260px;aspect-ratio:9/16;margin:0 auto"><canvas data-mini></canvas></div><a class="btn btn-garis btn-kecil btn-blok" style="margin-top:10px" href="#/studio">' + ic('clapperboard', 'kecil') + ' Buka di Studio Iklan</a>';
          pemutar = Studio.pemutar($('[data-mini]', w), { preset: presetIklan(), hasil: hasil, rasio: '9:16', durasi: 15, tema: 'aurora', usaha: st.klien.usaha, watermark: me.is_demo ? 'DEMO' : '' }); pemutar.main();
        }
      }
    }
    function bacaForm() {
      var g = function (n) { var i = $('[name=' + n + ']', ctx.el); return i ? i.value.trim() : ''; };
      st.judul = g('judul') || st.judul; st.klien = { nama: g('k_nama'), usaha: g('k_usaha'), wa: g('k_wa'), email: g('k_email') };
      if (owner) { var b = g('o_buffer'), dk = g('o_diskon'), dl = g('o_deal'); st.bufferPct = b === '' ? 0 : Number(b); st.overrideDiskonPct = dk === '' ? undefined : Number(dk); st.overrideDeal = dl ? Number(dl) : undefined; st.alasan = g('o_alasan'); var ka = $('[data-klien-akun]', ctx.el); st.klienAkun = ka ? ka.value : ''; }
    }
    function simpan(btn, keWa) {
      bacaForm();
      if (!st.paham) { toast('Centang "Saya paham" biaya pihak ketiga terlebih dahulu', 'peringatan'); var p = $('[data-paham]', ctx.el); if (p) p.closest('label').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (st.model === 'custom' && !hasil.lines.length) return toast('Pilih minimal satu modul', 'peringatan');
      var jendela = keWa ? window.open('', '_blank') : null;
      UI.aksi(btn, T('quote.create', { preset_slug: st.preset_slug, project_title: st.judul, input: Kalk.input(st), client: st.klien, client_user_id: st.klienAkun || '', override_reason: st.alasan || '', utm: sessionStorage.getItem('apm_utm') || '',
        ad_snapshot: { tema: 'aurora', usaha: st.klien.usaha } }, { sesudah: [['quote.mine', {}], ['auth.boot', {}], ['saved.list', {}]] })).then(function (r) {
        if (keWa) { if (Pub.data.set.admin_wa && jendela) jendela.location = r.waUrl; else { if (jendela) jendela.close(); toast('Nomor WA Owner belum diatur. Proposal tetap tersimpan.', 'peringatan'); } }
        UI.modal('<div class="kosong" style="padding:6px"><div class="orb">' + ic('check-circle-2', 'besar') + '</div><h3>Proposal ' + h(r.code) + ' tersimpan</h3><p>Total <b class="angka">' + rp(r.deal) + '</b> · ±' + r.weeks + ' minggu' + (r.margin ? '<br><span class="lencana m-' + r.margin.level + '">Margin ' + r.margin.level + '</span>' : '') + '</p>' +
          '<div class="baris bungkus" style="justify-content:center"><a class="btn btn-utama" href="#/q/' + h(r.code) + '" data-tutup>' + ic('file-text') + ' Lihat Proposal</a>' + (Pub.data.set.admin_wa ? '<a class="btn btn-wa" href="' + h(r.waUrl) + '" target="_blank" rel="noopener">' + ic('message-circle') + ' Kirim WA</a>' : '') +
          '<a class="btn btn-ajaib" href="#/studio?kode=' + h(r.code) + '" data-tutup>' + ic('clapperboard') + ' Buat Iklan</a><button class="btn btn-garis btn-kecil" data-salin-link="' + h(r.link) + '">' + ic('link', 'kecil') + ' Salin link</button></div></div>').el
          .addEventListener('click', function (e) { var b2 = e.target.closest('[data-salin-link]'); if (b2) salin(/^https?:/.test(b2.dataset.salinLink) ? b2.dataset.salinLink : location.href.split('#')[0] + b2.dataset.salinLink); });
      }).catch(function (er) { if (jendela) jendela.close(); if (er.code === 'ALASAN_WAJIB') { var dt = $('details', ctx.el); if (dt) dt.open = true; } });
    }
    gambarOpsiModel(); gambarModul(); hitungUlang();
    ctx.on('change', '[data-modul-kode]', function (e, i) { var c = i.dataset.modulKode; if (i.checked) st.modules[c] = 1; else delete st.modules[c]; i.closest('.modul').classList.toggle('aktif', i.checked); if (kat[c] && kat[c].is_qty_allowed) gambarModul(); hitungUlang(); });
    ctx.on('click', '[data-qty]', function (e, b) { var c = b.dataset.kode; st.modules[c] = Math.max(1, Math.min(50, (st.modules[c] || 1) + Number(b.dataset.qty))); b.parentNode.querySelector('b').textContent = st.modules[c]; hitungUlang(); });
    ctx.on('click', '[data-platform] [data-v]', function (e, b) { st.platform = b.dataset.v; $$('[data-platform] .tag', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); var te = d.tiers.filter(function (t) { return t.platform_slug === st.platform && Number(t.tier_level) === Number(st.tier); })[0]; $('[data-edu]', ctx.el).innerHTML = te ? ic('info', 'kecil') + ' ' + h(te.platform_name + ' · ' + te.tier_label + ': ' + te.price_range_lbl + ' · ' + te.duration_lbl + ' — ' + te.edu_note) : ''; gambarModul(); hitungUlang(); });
    ctx.on('click', '[data-tier] [data-v]', function (e, b) { st.tier = +b.dataset.v; $$('[data-tier] button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); $('[data-platform] .tag.aktif', ctx.el).click(); });
    ctx.on('change', '[name=model]', function (e, i) { st.model = i.value; gambarOpsiModel(); gambarModul(); hitungUlang(); });
    ctx.on('change', '[data-fullip]', function (e, i) { st.fullIp = i.checked; hitungUlang(); });
    ctx.on('click', '[data-varian] button', function (e, b) { st.templateVarian = b.dataset.v; $$('[data-varian] button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); hitungUlang(); });
    ctx.on('change', '[data-preset]', function (e, sel) { var p = Pub.preset(sel.value), lama = st.klien; Kalk.st = st = Kalk.baru(p, d, me); st.klien = lama; if (!p) { st.modules = {}; st.judul = 'Proyek Custom'; } Router.ganti('#/kalkulator' + (p ? '?preset=' + p.slug : '')); if (!p) Router.tampilkan(); });
    ctx.on('click', '[data-aturan]', function (e, b) { var ij = b.dataset.aturan.split(':'), a = hasil.peringatan[+ij[0]].aksi[+ij[1]];
      (a.hapus || []).forEach(function (c) { delete st.modules[c]; }); (a.tambah || []).forEach(function (c) { st.modules[c] = 1; }); if (a.platform) { st.platform = a.platform; $$('[data-platform] .tag', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x.dataset.v === a.platform); }); }
      gambarModul(); hitungUlang(); toast('Diterapkan: ' + a.label, 'sukses'); });
    ctx.on('change', '[data-paham]', function (e, i) { st.paham = i.checked; });
    ctx.on('click', '[data-tab] button', function (e, b) { tab = b.dataset.v; $$('[data-tab] button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); gambarTab(); });
    ctx.on('input', '[name^=k_], [name=judul], [name^=o_]', debounce(function () { bacaForm(); if (owner) hitungUlang(); else Kalk.simpanSesi(); }, 250));
    ctx.on('click', '[data-simpan]', function (e, b) { simpan(b, false); });
    ctx.on('click', '[data-kirim-wa]', function (e, b) { simpan(b, true); });
    ctx.on('click', '[data-pdf]', function (e, b) { toast('Simpan dulu, lalu unduh PDF dari halaman proposal', 'info'); simpan(b, false); });
    ctx.on('click', '[data-ke-ringkas]', function () { $('[data-ringkas]', ctx.el).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    ctx.on('click', '[data-reset]', function () { Kalk.st = null; Router.ganti('#/kalkulator' + (st.preset_slug ? '?preset=' + st.preset_slug : '')); Router.tampilkan(); });
    ctx.on('click', '[data-banding]', function () {
      var alt = JSON.parse(JSON.stringify(st)), hemat = st.modules.A02 || st.platform !== 'gas';
      if (hemat) { delete alt.modules.A02; alt.modules.A01 = 1; ['C03', 'C05', 'E01', 'E02', 'E03', 'D03', 'D05'].forEach(function (c) { delete alt.modules[c]; }); alt.platform = 'gas'; }
      else { delete alt.modules.A01; alt.modules.A02 = 1; alt.modules.D02 = 1; alt.platform = 'pwa'; }
      var hA = CC.harga.hitung(Kalk.input(st), kat, s), hB = CC.harga.hitung(Kalk.input(alt), kat, s), kodeA = hA.lines.map(function (l) { return l.code; }), kodeB = hB.lines.map(function (l) { return l.code; });
      var kol = function (judul, hh, kode, lain, warna) { return '<div class="kaca-gelap panel-sm" style="border-radius:18px;border-color:' + warna + '"><b>' + judul + '</b><div class="total angka" style="font-size:26px;font-family:var(--f-judul);margin:6px 0">' + rp(hh.deal) + '</div><div class="redup kecil">±' + hh.weeks + ' minggu · ' + hh.lines.length + ' modul</div><ul class="kecil" style="padding-left:18px">' +
        hh.lines.map(function (l) { return '<li' + (lain.indexOf(l.code) < 0 ? ' style="color:#A7F3D0"' : '') + '>' + h(l.name) + '</li>'; }).join('') + '</ul></div>'; };
      UI.modal('<h3>Bandingkan 2 Opsi</h3><p class="redup">' + (hemat ? 'Versi hemat memakai GAS + Sheets (server Rp0) tanpa fitur real-time/native.' : 'Versi lengkap memakai Supabase + PWA untuk multi-user.') + '</p><div class="grid2">' +
        kol('Pilihan Anda', hA, kodeA, kodeB, 'rgba(61,165,255,.6)') + kol(hemat ? 'Opsi Hemat (GAS)' : 'Opsi Lengkap (Supabase + PWA)', hB, kodeB, kodeA, 'rgba(217,106,230,.6)') + '</div>' +
        '<p class="kecil" style="margin-top:12px">Selisih: <b class="angka">' + rp(Math.abs(hA.deal - hB.deal)) + '</b>. Rekomendasi: ' + (hemat ? 'pilih Hemat bila pengguna < 50 orang & tanpa fitur real-time.' : 'pilih Lengkap bila banyak pengguna bersamaan & data penting.') + '</p>' +
        '<div class="baris" style="justify-content:flex-end"><button class="btn btn-utama" data-pakai-alt data-tutup>Pakai opsi ini</button></div>', { lebar: true }).el.querySelector('[data-pakai-alt]').onclick = function () { Kalk.st = st = Object.assign(st, { modules: alt.modules, platform: alt.platform }); Router.tampilkan({ diam: true }); };
    });
    window.addEventListener('hashchange', function lepas() { if (pemutar) pemutar.hentikan(); window.removeEventListener('hashchange', lepas); });
  });
} });

/* ---------- PROPOSAL SAYA ---------- */
Router.daftar('proposal', { shell: true, judul: 'Proposal Saya', kerangka: 'tabel', muat: function () { return [['quote.mine', {}]]; }, render: function (ctx) {
  return Promise.all([Q('quote.mine', {}), Pub.siap()]).then(function (hs) {
    var semua = hs[0], f = HST.proposal.f || 'semua';
    var cocok = function (q) { return f === 'semua' || (f === 'aktif' && !q.expired && ['baru', 'dihubungi', 'demo'].indexOf(q.status) > -1) || (f === 'setuju' && (q.status === 'disetujui' || q.status === 'deal')) || (f === 'habis' && q.expired && q.status !== 'deal'); };
    var daftar = semua.filter(cocok);
    ctx.el.innerHTML = UI.atas('Proposal Saya', semua.length + ' simulasi & penawaran', '<a href="#/kalkulator" class="btn btn-utama btn-kecil">' + ic('plus', 'kecil') + ' Baru</a>') +
      '<div class="tab-bar">' + [['semua', 'Semua'], ['aktif', 'Aktif'], ['setuju', 'Disetujui'], ['habis', 'Kedaluwarsa']].map(function (t) { return '<button class="tag' + (t[0] === f ? ' aktif' : '') + '" data-f="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (daftar.length ? '<div class="kolom stagger">' + daftar.map(function (q) { var p = Pub.preset(q.preset_slug);
        return '<div class="kaca kartu interaktif baris" style="gap:14px;align-items:center">' + (p ? '<img src="' + gambarCover(p.cover) + '" alt="" style="width:64px;height:64px;border-radius:16px;object-fit:cover">' : '<span class="gelembung">' + ic('file-text') + '</span>') +
          '<div style="flex:1;min-width:0"><div class="baris bungkus" style="gap:8px"><b>' + h(q.project_title) + '</b>' + lencanaQuote(q, true) + (q.is_demo ? '<span class="lencana l-kuning">DEMO</span>' : '') + '</div>' +
          '<div class="redup kecil">' + h(q.code) + ' · ' + h(PLATFORM[q.platform] || q.platform) + ' · dibuat ' + tglID(q.created_at) + ' · berlaku s/d ' + tglID(q.expires_at) + ' · dilihat ' + q.view_count + '×</div></div>' +
          '<b class="angka sembunyi-hp" style="font-family:var(--f-judul);font-size:18px">' + rp(q.deal_total) + '</b><div class="baris"><a class="btn btn-garis btn-kecil" href="#/q/' + h(q.code) + '">' + ic('eye', 'kecil') + '<span class="sembunyi-hp">Buka</span></a>' +
          '<a class="btn btn-hantu btn-kecil" href="#/kalkulator?dari=' + h(q.code) + '" title="Duplikat & ubah">' + ic('copy', 'kecil') + '</a><a class="btn btn-hantu btn-kecil" href="#/studio?kode=' + h(q.code) + '" title="Iklan">' + ic('clapperboard', 'kecil') + '</a>' +
          '<button class="btn btn-hantu btn-kecil" data-simpan-q="' + h(q.code) + '" title="Simpan">' + ic('bookmark', 'kecil') + '</button></div></div>'; }).join('') + '</div>'
        : '<div class="kaca panel">' + UI.kosong('Belum ada proposal di sini', 'Mulai dari kalkulator: pilih fitur, lalu simpan proposal.', '<a href="#/kalkulator" class="btn btn-utama">' + ic('calculator') + ' Buka Kalkulator</a>') + '</div>');
    ctx.on('click', '[data-f]', function (e, b) { HST.proposal.f = b.dataset.f; Router.tampilkan({ diam: true }); });
    ctx.on('click', '[data-simpan-q]', function (e, b) { T('saved.toggle', { type: 'quote', ref: b.dataset.simpanQ }).then(function (r) { toast(r.aktif ? 'Disimpan' : 'Dihapus dari tersimpan', 'sukses'); }).catch(galatToast); });
  });
} });

/* ---------- TAGIHAN & PEMBAYARAN ---------- */
function kompresGambar(file, maks, kualitas) {
  return new Promise(function (ok, gagal) {
    if (!/^image\//.test(file.type)) return gagal(new Error('File harus berupa gambar.'));
    var img = new Image(); img.onload = function () { var s = Math.min(1, (maks || 1280) / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', kualitas || .8)); };
    img.onerror = function () { gagal(new Error('Gambar tidak bisa dibaca.')); }; img.src = URL.createObjectURL(file);
  });
}
Router.daftar('tagihan', { shell: true, judul: 'Tagihan', kerangka: 'tabel', muat: function () { return [['billing.mine', {}]]; }, render: function (ctx) {
  return Q('billing.mine', {}).then(function (b) {
    var belum = b.tagihan.filter(function (t) { return t.status === 'Belum Bayar' || t.status === 'Terlambat'; }), demo = Sesi.demo();
    var grup = {}; b.pembayaran.forEach(function (p) { (grup[p.grup] = grup[p.grup] || []).push(p); });
    ctx.el.innerHTML = UI.atas('Tagihan & Pembayaran', 'Bayar per termin, unggah 1 bukti untuk beberapa tagihan, unduh kwitansi resmi ber-QR.') +
      (b.tagihan.length ? '<div class="kaca panel"><div class="tabel-wrap"><table class="tabel"><thead><tr><th></th><th>Tagihan</th><th>Jatuh tempo</th><th>Status</th><th class="kanan">Jumlah</th></tr></thead><tbody>' +
        b.tagihan.map(function (t) { var bisa = t.status === 'Belum Bayar' || t.status === 'Terlambat'; return '<tr><td>' + (bisa && !demo ? '<input type="checkbox" class="cek" data-pilih="' + h(t.id) + '" data-jml="' + t.jumlah + '" aria-label="Pilih">' : '') + '</td><td><b>' + h(t.nama) + '</b><div class="redup kecil">' + h(t.kode) + '</div></td><td>' + tglID(t.jatuh_tempo) + '</td><td>' + lencanaTagihan(t.status) + '</td><td class="kanan angka tebal">' + rp(t.jumlah) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' + (belum.length && !demo ? '<div class="baris antara bungkus" style="margin-top:14px"><span>Terpilih: <b class="angka" data-total-pilih>Rp0</b></span><button class="btn btn-utama" data-bayar disabled>' + ic('upload') + ' Bayar & Unggah Bukti</button></div>' : '') + '</div>'
        : '<div class="kaca panel">' + UI.kosong('Belum ada tagihan', demo ? 'Di mode demo, tagihan muncul setelah Owner menerbitkan termin untuk proposal yang deal.' : 'Tagihan termin muncul di sini setelah proposal Anda disepakati (deal).', '<a href="#/proposal" class="btn btn-garis">Lihat proposal</a>') + '</div>') +
      (Object.keys(grup).length ? '<div class="judul-seksi"><h2>Riwayat pembayaran</h2></div><div class="kolom">' + Object.keys(grup).map(function (g) { var rows = grup[g], tot = rows.reduce(function (a, r) { return a + r.jumlah; }, 0), st = rows[0].status;
        return '<div class="kaca kartu baris bungkus"><span class="gelembung">' + ic(st === 'Terverifikasi' ? 'check-circle-2' : st === 'Ditolak' ? 'x-circle' : 'clock') + '</span><div style="flex:1;min-width:0"><b class="angka">' + rp(tot) + '</b> <span class="lencana ' + (st === 'Terverifikasi' ? 'l-hijau' : st === 'Ditolak' ? 'l-merah' : 'l-biru') + '">' + h(st) + '</span>' +
          '<div class="redup kecil">' + rows.length + ' tagihan · ' + tglID(rows[0].tanggal, true) + (rows[0].catatan ? ' · ' + h(rows[0].catatan) : '') + '</div></div>' + (st === 'Terverifikasi' ? '<button class="btn btn-garis btn-kecil" data-kwitansi="' + h(g) + '">' + ic('receipt', 'kecil') + ' Kwitansi ' + h(rows[0].no_kwitansi) + '</button>' : '') + '</div>'; }).join('') + '</div>' : '');
    var hitungPilih = function () { var tot = 0, n = 0; $$('[data-pilih]:checked', ctx.el).forEach(function (i) { tot += +i.dataset.jml; n++; }); var el = $('[data-total-pilih]', ctx.el); if (el) el.textContent = rp(tot); var bb = $('[data-bayar]', ctx.el); if (bb) bb.disabled = !n; return { tot: tot, ids: $$('[data-pilih]:checked', ctx.el).map(function (i) { return i.dataset.pilih; }) }; };
    ctx.on('change', '[data-pilih]', hitungPilih);
    ctx.on('click', '[data-kwitansi]', function (e, btn) { UI.aksi(btn, T('billing.receipt', { grup: btn.dataset.kwitansi }).then(function (k) { return Cetak.kwitansi(k); })).catch(function () { }); });
    ctx.on('click', '[data-bayar]', function () {
      var p = hitungPilih();
      var m = UI.modal('<h3>' + ic('wallet') + ' Bayar ' + p.ids.length + ' tagihan</h3><p class="redup">Total <b class="angka">' + rp(p.tot) + '</b>. ' + h(b.bank_info || '') + '</p><form novalidate>' +
        UI.medan('jumlah', 'Jumlah yang ditransfer (Rp)', { tipe: 'number', nilai: p.tot, bantuan: 'Kelebihan transfer dicatat di tagihan terakhir.' }) + '<div class="grid2">' + UI.medan('metode', 'Metode', { tipe: 'select', pilihan: ['Transfer Bank', 'QRIS', 'E-Wallet', 'Tunai'] }) + UI.medan('no_ref', 'No. referensi (opsional)', {}) + '</div>' +
        '<div class="medan"><label>Foto bukti transfer</label><input type="file" name="bukti" accept="image/*" required><div class="galat"></div><img data-pratinjau style="max-height:180px;border-radius:12px;margin-top:8px;display:none"></div>' +
        '<button class="btn btn-utama btn-blok">' + ic('send') + ' Kirim Bukti</button></form>');
      var data = null;
      m.el.querySelector('[name=bukti]').onchange = function (e) { var f = e.target.files[0]; if (!f) return; kompresGambar(f, 1280, .8).then(function (u) { data = u; var im = m.el.querySelector('[data-pratinjau]'); im.src = u; im.style.display = 'block'; }, galatToast); };
      m.el.querySelector('form').onsubmit = function (e) { e.preventDefault(); var v = UI.form(e.target); if (!data) return UI.isiGalat(e.target, { bukti: 'Pilih foto bukti transfer.' });
        UI.aksi(e.target.querySelector('.btn-utama'), T('billing.submitProof', { tagihan_ids: p.ids, jumlah: Number(v.jumlah), metode: v.metode, no_ref: v.no_ref, bukti: data }), e.target).then(function (r) { m.tutup(); toast(r.pesan, 'sukses'); Router.tampilkan({ diam: true }); }).catch(function () { }); };
    });
  });
} });

/* ---------- TERSIMPAN ---------- */
Router.daftar('tersimpan', { shell: true, judul: 'Tersimpan', muat: function () { return [['saved.list', {}], ['ad.mine', {}]]; }, render: function (ctx) {
  return Promise.all([Q('saved.list', {}), Q('quote.mine', {}), Q('ad.mine', {}), Pub.siap()]).then(function (hs) {
    var saved = hs[0], qs = hs[1], ads = hs[2], tab = ctx.q.tab || 'preset';
    var pre = saved.filter(function (s) { return s.type === 'preset'; }).map(function (s) { return Pub.preset(s.ref); }).filter(Boolean);
    var qsS = saved.filter(function (s) { return s.type === 'quote'; }).map(function (s) { return qs.filter(function (q) { return q.code === s.ref; })[0]; }).filter(Boolean);
    ctx.el.innerHTML = UI.atas('Tersimpan', 'Preset, proposal, dan konfigurasi iklan favorit Anda.') +
      '<div class="tab-bar">' + [['preset', 'Preset (' + pre.length + ')'], ['proposal', 'Proposal (' + qsS.length + ')'], ['iklan', 'Iklan (' + ads.length + ')']].map(function (t) { return '<a class="tag' + (t[0] === tab ? ' aktif' : '') + '" href="#/tersimpan?tab=' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</div>' +
      (tab === 'preset' ? (pre.length ? '<div class="playlist stagger">' + pre.map(function (p) { return kartuPreset(p, true, hargaPreset(p).deal); }).join('') + '</div>' : '<div class="kaca panel">' + UI.kosong('Belum ada preset tersimpan', 'Ketuk ikon bookmark pada kartu preset di Beranda.', '<a href="#/app" class="btn btn-utama">Ke Beranda</a>') + '</div>')
        : tab === 'proposal' ? (qsS.length ? '<div class="kolom">' + qsS.map(function (q) { return '<a class="kaca kartu interaktif baris" href="#/q/' + h(q.code) + '"><span class="gelembung">' + ic('file-text') + '</span><div style="flex:1"><b>' + h(q.project_title) + '</b><div class="redup kecil">' + h(q.code) + '</div></div>' + lencanaQuote(q, true) + '<b class="angka">' + rp(q.deal_total) + '</b></a>'; }).join('') + '</div>' : '<div class="kaca panel">' + UI.kosong('Belum ada proposal tersimpan', 'Ketuk bookmark di daftar Proposal Saya.') + '</div>')
        : (ads.length ? '<div class="grid3">' + ads.map(function (a) { var p = Pub.preset(a.preset_slug); return '<a class="kaca kartu interaktif" href="#/studio?preset=' + h(a.preset_slug) + (a.quote_code ? '&kode=' + h(a.quote_code) : '') + '"><div class="baris"><span class="gelembung">' + ic('clapperboard') + '</span><div><b>' + h((a.payload && a.payload.usaha) || (p ? p.title : a.preset_slug)) + '</b><div class="redup kecil">' + h(a.ratio) + ' · ' + a.duration + ' dtk · ' + relatif(a.created_at) + '</div></div></div></a>'; }).join('') + '</div>' : '<div class="kaca panel">' + UI.kosong('Belum ada iklan tersimpan', 'Tekan Simpan di Studio Iklan.', '<a href="#/studio" class="btn btn-utama">Buka Studio</a>') + '</div>'));
    ctx.on('click', '[data-simpan]', function (e, b) { e.stopPropagation(); T('saved.toggle', { type: 'preset', ref: b.dataset.simpan }).then(function () { Router.tampilkan({ diam: true }); }).catch(galatToast); });
    ctx.on('click', '[data-preset]', function (e, k) { if (e.target.closest('a,button')) return; bukaPreviewPreset(Pub.preset(k.dataset.preset)); });
  });
} });

/* ---------- NOTIFIKASI ---------- */
var IKON_NOTIF = { proposal: 'file-text', disetujui: 'check-circle-2', tagihan: 'wallet', bayar: 'receipt', lead: 'trending-up', klien: 'users', sistem: 'sparkles', promo: 'badge-percent' };
Router.daftar('notifikasi', { shell: true, judul: 'Notifikasi', muat: function () { return [['notif.list', {}]]; }, render: function (ctx) {
  return Q('notif.list', {}).then(function (list) {
    var belum = list.filter(function (n) { return !n.is_read; }).length;
    ctx.el.innerHTML = UI.atas('Notifikasi', belum ? belum + ' belum dibaca' : 'Semua sudah dibaca', belum ? '<button class="btn btn-garis btn-kecil" data-baca-semua>' + ic('check', 'kecil') + ' Tandai semua dibaca</button>' : '') +
      (list.length ? '<div class="kolom stagger">' + list.map(function (n) { return '<a class="kaca kartu interaktif baris" href="' + h(n.link || '#/notifikasi') + '" data-notif="' + h(n.id) + '" style="' + (n.is_read ? 'opacity:.72' : 'border-color:rgba(61,165,255,.6)') + '"><span class="gelembung">' + ic(IKON_NOTIF[n.kind] || 'bell') + '</span><div style="flex:1;min-width:0"><b>' + h(n.title) + '</b><div class="redup kecil">' + h(n.body) + '</div></div><span class="redup kecil">' + relatif(n.created_at) + '</span>' + (n.is_read ? '' : '<span style="width:10px;height:10px;border-radius:50%;background:var(--neon);box-shadow:0 0 10px var(--neon)"></span>') + '</a>'; }).join('') + '</div>'
        : '<div class="kaca panel">' + UI.kosong('Belum ada notifikasi', 'Status proposal, tagihan, dan info penting akan muncul di sini.') + '</div>');
    ctx.on('click', '[data-baca-semua]', function (e, b) { UI.aksi(b, T('notif.read', { semua: true }, { sesudah: [['auth.boot', {}]] })).then(function () { if (Sesi.boot) Sesi.boot.notifBelum = 0; Shell.gambarMenu(); Router.tampilkan({ diam: true }); }).catch(function () { }); });
    ctx.on('click', '[data-notif]', function (e, a) { if (a.style.opacity) return; T('notif.read', { id: a.dataset.notif }).then(function () { if (Sesi.boot && Sesi.boot.notifBelum) { Sesi.boot.notifBelum--; Shell.gambarMenu(); } }).catch(function () { }); });
  });
} });

/* ---------- PROFIL ---------- */
Router.daftar('profil', { shell: true, judul: 'Profil', render: function (ctx) {
  var me = Sesi.me, b = Sesi.boot || {}, k = b.kuota || {}, demo = me.is_demo, owner = Sesi.owner();
  var meter = function (lbl, pakai, maks) { if (maks >= 9999) return '<div><div class="baris antara kecil"><span>' + lbl + '</span><b>Tanpa batas</b></div></div>'; var p = Math.min(100, Math.round(pakai / Math.max(1, maks) * 100)); return '<div><div class="baris antara kecil"><span>' + lbl + '</span><b class="angka">' + pakai + ' / ' + maks + '</b></div><div style="height:8px;border-radius:8px;background:rgba(255,255,255,.15);margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:' + p + '%;background:linear-gradient(90deg,var(--neon),var(--mag));box-shadow:0 0 10px var(--neon)"></i></div></div>'; };
  var visual = localStorage.getItem('apm_visual') || 'auto';
  var semuaMenu = (owner ? MENU_OWNER : []).concat(MENU_KLIEN.filter(function (m) { return m[0] !== 'profil' && !(owner && m[0] === 'tagihan'); }));
  ctx.el.innerHTML = UI.atas('Profil & Akun', h(me.role === 'owner' ? 'Owner' : me.role === 'demo_owner' ? 'Owner Demo (lihat saja)' : demo ? 'Tamu Demo' : 'Klien terdaftar')) +
    '<div class="hanya-hp kaca panel" style="margin-bottom:14px"><div class="grid3" style="grid-template-columns:repeat(3,1fr);gap:10px">' + semuaMenu.map(function (m) { return '<a href="#/' + m[0] + '" class="kolom" style="align-items:center;gap:6px;text-align:center;font-size:11.5px;font-weight:600"><span class="gelembung">' + ic(m[1]) + '</span>' + h(m[2]) + '</a>'; }).join('') + '</div></div>' +
    '<div class="grid2"><div class="kolom" style="gap:16px"><div class="kaca panel"><div class="baris" style="margin-bottom:16px"><span class="ava gelembung" style="width:64px;height:64px;font-family:var(--f-judul);font-size:22px;font-weight:700">' + h(inisial(me.nama)) + '</span><div><b style="font-size:18px;font-family:var(--f-judul)">' + h(me.nama) + '</b><div class="redup kecil">' + h(me.email || 'Sesi demo') + '</div></div></div>' +
    (demo ? (me.role === 'demo' ? '<div class="peringatan-kotak peringatan">' + ic('clock') + '<div>Sesi demo berakhir dalam <b>' + sisaJam(me.demo_expires) + '</b>.<div class="aksi"><a href="#/daftar-permanen" class="btn btn-ajaib btn-kecil">Simpan permanen</a></div></div></div>' : '<p class="redup">Mode Demo Owner: semua halaman owner bisa dilihat, perubahan tidak disimpan.</p>') :
      '<form data-form="profil" novalidate>' + UI.medan('nama', 'Nama', { nilai: me.nama }) + UI.medan('usaha', 'Nama usaha', { nilai: me.usaha }) + UI.medan('wa', 'WhatsApp', { nilai: me.wa, ph: '0812xxxxxxx' }) + '<button class="btn btn-utama">' + ic('check') + ' Simpan profil</button></form>') + '</div>' +
    (!demo ? '<div class="kaca panel"><h3 style="font-size:16px;margin-bottom:12px">' + ic('lock') + ' Ganti sandi</h3><form data-form="sandi" novalidate>' + UI.medan('lama', 'Sandi lama', { tipe: 'password' }) + UI.medan('baru', 'Sandi baru (min. 8)', { tipe: 'password' }) + '<button class="btn btn-garis">Ganti sandi</button></form></div>' : '') + '</div>' +
    '<div class="kolom" style="gap:16px"><div class="kaca panel"><h3 style="font-size:16px;margin-bottom:12px">' + ic('palette') + ' Tampilan & efek</h3><label class="redup kecil tebal">Efek visual 5D</label><div class="segmen" data-visual style="margin:8px 0 16px">' +
    [['auto', 'Otomatis'], ['full', 'Penuh'], ['lite', 'Lite (hemat)']].map(function (v) { return '<button data-v="' + v[0] + '"' + (visual === v[0] ? ' class="aktif"' : '') + '>' + v[1] + '</button>'; }).join('') + '</div>' +
    '<label class="baris"><span class="saklar"><input type="checkbox" data-suara' + (Efek.suara ? ' checked' : '') + '><span></span></span> Suara & getar lembut saat menekan tombol</label>' +
    '<button class="btn btn-garis btn-blok" data-pasang style="margin-top:16px">' + ic('smartphone') + ' Pasang aplikasi di HP / laptop</button></div>' +
    (!owner ? '<div class="kaca panel kolom" style="gap:14px"><h3 style="font-size:16px">' + ic('gauge') + ' Kuota</h3>' + meter('Simulasi tersimpan', k.quotesPakai || 0, k.quotes || 0) + meter('AI Copywriter ' + (demo ? '(per sesi)' : '(hari ini)'), k.aiPakai || 0, k.ai || 0) + meter('Ekspor iklan ' + (demo ? '(per sesi)' : '(bulan ini)'), k.eksporPakai || 0, k.ekspor || 0) + '<p class="redup kecil" style="margin:0">Butuh kuota lebih? Hubungi Owner.</p></div>' : '') +
    '<div class="kaca panel"><button class="btn btn-garis btn-blok" data-keluar style="color:#FECACA">' + ic('log-out') + ' Keluar</button>' + (me.role === 'member' ? '<button class="btn btn-hantu btn-blok btn-kecil" data-hapus-akun style="margin-top:8px;color:#FCA5A5">' + ic('trash-2', 'kecil') + ' Hapus akun saya</button>' : '') +
    '<p class="redup kecil tengah" style="margin:12px 0 0">APM Studio v' + VERSI_APP + (MOCK ? ' · pratinjau lokal <button class="btn btn-hantu btn-kecil" data-reset-mock>reset data</button>' : '') + '</p></div></div></div>';
  ctx.on('submit', '[data-form=profil]', function (e, f) { e.preventDefault(); UI.aksi(f.querySelector('.btn'), T('profile.update', UI.form(f)), f).then(function (r) { Sesi.me = r.me; Sesi.simpan(API.token, r.me, !!localStorage.getItem('apm_token')); Shell.gambarMenu(); toast('Profil disimpan', 'sukses'); }).catch(function () { }); });
  ctx.on('submit', '[data-form=sandi]', function (e, f) { e.preventDefault(); UI.aksi(f.querySelector('.btn'), T('auth.changePassword', UI.form(f)), f).then(function (r) { f.reset(); toast(r.pesan, 'sukses'); }).catch(function () { }); });
  ctx.on('click', '[data-visual] button', function (e, b) { $$('[data-visual] button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); Efek.setVisual(b.dataset.v); if (!demo || true) T('profile.update', { visual_mode: b.dataset.v }).catch(function () { }); });
  ctx.on('change', '[data-suara]', function (e, i) { Efek.setSuara(i.checked); });
  ctx.on('click', '[data-pasang]', function () { PWA.pasang(); });
  ctx.on('click', '[data-keluar]', function () { UI.konfirmasi('Keluar?', 'Anda akan keluar dari akun ini.', 'Keluar').then(function (y) { if (y) Sesi.keluar(); }); });
  ctx.on('click', '[data-reset-mock]', function () { UI.konfirmasi('Reset data pratinjau?', 'Semua data contoh di browser ini dihapus dan diisi ulang.', 'Reset', true).then(function (y) { if (y) { CC.resetPratinjau(); Sesi.hapusPenyimpanan(); location.reload(); } }); });
  ctx.on('click', '[data-hapus-akun]', function () { UI.tanya('Hapus akun permanen', 'Ketik sandi Anda untuk konfirmasi', '', { tombol: 'Hapus akun', pesan: 'Data pribadi Anda dihapus. Tindakan ini tidak bisa dibatalkan.' }).then(function (pw) { if (pw === null) return; T('profile.delete', { password: pw }).then(function () { toast('Akun dihapus', 'sukses'); Sesi.keluar(); }).catch(galatToast); }); });
} });
