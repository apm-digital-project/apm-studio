/* =====================================================================
 * APM Studio — INTI FRONTEND
 * API (POST text/plain tanpa preflight) · lapisan data SWR + batch + dedupe
 * (gas-scale-turbo2) · sesi · router instan · shell + navbar aktif · efek 5D
 * ===================================================================== */
var CFG = window.CONFIG || {};
var MOCK = !CFG.GAS_API_URL;
var VERSI_APP = '1.0.0';

/* ---------------- Utilitas ---------------- */
function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
function h(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rp(n) { return CC.harga.rupiah(Number(n) || 0); }
function rpPendek(n) { n = Number(n) || 0; if (n >= 1e9) return 'Rp' + (n / 1e9).toFixed(1).replace('.', ',') + 'M'; if (n >= 1e6) { var v = n / 1e6; return 'Rp' + (n >= 1e7 || v % 1 < .05 ? Math.round(v) : v.toFixed(1).replace('.', ',')) + 'jt'; } if (n >= 1e3) return 'Rp' + Math.round(n / 1e3) + 'rb'; return 'Rp' + n; }
var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tglID(iso, jam) { if (!iso) return '-'; var d = new Date(String(iso).length === 10 ? iso + 'T00:00:00' : iso); if (isNaN(d)) return String(iso);
  return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() + (jam ? ' ' + String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0') : ''); }
function relatif(iso) { var s = (Date.now() - new Date(iso)) / 1000; if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' mnt lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu'; if (s < 604800) return Math.floor(s / 86400) + ' hari lalu'; return tglID(iso); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function hashData(d) { var s = JSON.stringify(d) || '', x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x; }
function inisial(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
function unduhTeks(nama, isi, tipe) { var b = new Blob([isi], { type: tipe || 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function salin(teks) { return (navigator.clipboard ? navigator.clipboard.writeText(teks) : Promise.reject()).then(function () { toast('Tersalin ke papan klip', 'sukses'); }, function () {
  var t = document.createElement('textarea'); t.value = teks; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast('Tersalin', 'sukses'); } catch (e) { toast('Gagal menyalin', 'galat'); } t.remove(); }); }
function bagikan(judul, url, teks) {
  var u = /^https?:/.test(url) ? url : location.href.split('#')[0] + url;
  if (navigator.share) return navigator.share({ title: judul, text: teks || judul, url: u }).catch(function () { });
  return salin(u);
}
function muatSkrip(src) { return new Promise(function (ok, gagal) { if ($('script[data-src="' + src + '"]')) return ok(); var s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = function () { gagal(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); }); }
var STATUS_Q = { baru: ['Baru', 'l-biru'], dihubungi: ['Dihubungi', 'l-ungu'], demo: ['Demo/UAT', 'l-kuning'], disetujui: ['Disetujui', 'l-hijau'], deal: ['Deal', 'm-hijau'], batal: ['Batal', 'l-merah'] };
function lencanaQuote(q, sisiKlien) {
  if (q.status !== 'deal' && q.status !== 'batal' && q.expired) return '<span class="lencana l-merah">Kedaluwarsa</span>';
  if (sisiKlien && q.status === 'baru') return q.view_count > 0 ? '<span class="lencana l-ungu">Dilihat</span>' : '<span class="lencana l-biru">Terkirim</span>';
  var s = STATUS_Q[q.status] || [q.status, 'l-abu']; return '<span class="lencana ' + s[1] + '">' + h(s[0]) + '</span>';
}
var STATUS_T = { 'Belum Bayar': 'l-kuning', 'Terlambat': 'l-merah', 'Menunggu Verifikasi': 'l-biru', 'Lunas': 'l-hijau', 'Batal': 'l-abu' };
function lencanaTagihan(s) { return '<span class="lencana ' + (STATUS_T[s] || 'l-abu') + '">' + h(s) + '</span>'; }
var PLATFORM = { landing: 'Landing Page', gas: 'Web App GAS + Sheets', supabase: 'Full-Stack Supabase', pwa: 'PWA (Web Installable)', hybrid: 'Hybrid / Flutter / APK', native: 'Mobile Native' };
var TIER = ['', 'Starter', 'Growth', 'Pro', 'Custom/Enterprise'];
var MODEL = { custom: 'Proyek Custom', template: 'Beli Putus / Template', saas: 'Sewa Bulanan (SaaS)' };
function gambarCover(c) { return './assets/img/' + (['pos', 'qr', 'kurir', 'booking', 'toko', 'devices'].indexOf(c) > -1 ? c : 'devices') + '.webp'; }

/* ---------------- Bilah progres ---------------- */
var Muat = { n: 0, el: null,
  mulai: function () { this.el = this.el || $('#bilah'); if (!this.el) return; this.n++; this.el.style.opacity = 1; this.el.style.width = '30%'; var e = this.el; clearTimeout(this.t); this.t = setTimeout(function () { e.style.width = '75%'; }, 300); },
  selesai: function () { if (!this.el) return; this.n = Math.max(0, this.n - 1); if (this.n) return; var e = this.el; e.style.width = '100%'; setTimeout(function () { e.style.opacity = 0; e.style.width = '0'; }, 250); } };

/* ---------------- Klien API ---------------- */
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('pub.boot auth.boot quote.mine quote.public saved.list notif.list ad.mine billing.mine billing.receipt kwitansi.verify admin.dash admin.settings admin.catalog admin.quotes admin.users admin.billing admin.audit admin.antrean admin.receipt admin.billing.proof');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
var API = {
  token: '', transport: null, lastMs: 0,
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && action !== 'notif.kuras' && action !== 'ai.copy') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this;
    if (this.transport) return this.transport(JSON.parse(JSON.stringify(req)));
    var ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
      .then(function (res) {
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa internet Anda.');
      });
  },
  hangatkan: function (lingkup) {
    if (MOCK) return;
    try { var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return;
      sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

/* ---------------- Lapisan data: SWR + dedupe + epoch + batch + prefetch ---------------- */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], hs = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: hs };
      self.simpanSesi(); if (a === 'pub.boot') Pub.simpanLokal(d);
      if (latar && lama && lama.h !== hs && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return self.c[k] ? self.c[k].d : null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { if (k.indexOf('pub.boot') !== 0) { c[k].basi = true; c[k].tulis = true; } else c[k].basi = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
  },
  hapusSemua: function () { var pub = this.c[this.kunci('pub.boot', {})]; this.c = {}; if (pub) this.c[this.kunci('pub.boot', {})] = pub; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid()); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1] || {}); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).filter(function (k) { return k.indexOf('pub.boot') !== 0; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid(), JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid()) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* Katalog publik (modul, preset, tier, pengaturan publik) — tampil seketika dari penyimpanan lokal */
var Pub = {
  data: null,
  pulihkan: function () { try { var d = JSON.parse(localStorage.getItem('apm_pub_' + (MOCK ? 'mock' : 'gas')) || 'null'); if (d) { this.data = d; Data.c[Data.kunci('pub.boot', {})] = { d: d, t: 0, h: hashData(d), basi: true }; } } catch (e) { } },
  simpanLokal: function (d) { this.data = d; try { localStorage.setItem('apm_pub_' + (MOCK ? 'mock' : 'gas'), JSON.stringify(d)); } catch (e) { } },
  siap: function () { var self = this; return Q('pub.boot', {}, { ttl: 300000 }).then(function (d) { self.data = d; return d; }); },
  katalog: function () { var o = {}; (this.data ? this.data.modules : []).forEach(function (m) { o[m.code] = m; }); return o; },
  preset: function (slug) { return (this.data ? this.data.presets : []).filter(function (p) { return p.slug === slug; })[0] || null; }
};

/* ---------------- Sesi ---------------- */
var Sesi = {
  me: null, boot: null,
  uid: function () { return this.me ? this.me.id : 'tamu'; },
  muat: function () {
    try { var t = localStorage.getItem('apm_token') || sessionStorage.getItem('apm_token'); var m = JSON.parse(localStorage.getItem('apm_me') || sessionStorage.getItem('apm_me') || 'null');
      if (t && m) { API.token = t; this.me = m; } } catch (e) { }
  },
  simpan: function (token, me, ingat) {
    this.hapusPenyimpanan(); var st = ingat === false ? sessionStorage : localStorage;
    try { st.setItem('apm_token', token); st.setItem('apm_me', JSON.stringify(me)); } catch (e) { }
    API.token = token; this.me = me;
    if (me && me.visual_mode && me.visual_mode !== 'auto') Efek.setVisual(me.visual_mode, true);
  },
  simpanToken: function (t) { try { if (localStorage.getItem('apm_token')) localStorage.setItem('apm_token', t); else sessionStorage.setItem('apm_token', t); } catch (e) { } },
  hapusPenyimpanan: function () { ['apm_token', 'apm_me'].forEach(function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) { } }); },
  terapkanBoot: function (b) {
    if (!b) return; this.boot = b; if (b.me) { this.me = b.me; try { (localStorage.getItem('apm_token') ? localStorage : sessionStorage).setItem('apm_me', JSON.stringify(b.me)); } catch (e) { } }
    try { sessionStorage.setItem('boot_' + this.uid(), JSON.stringify(b)); } catch (e) { }
  },
  bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid()) || 'null'); } catch (e) { return null; } },
  keluar: function () { try { sessionStorage.removeItem('boot_' + this.uid()); } catch (e) { } Data.hapusSemua(); this.hapusPenyimpanan(); API.token = ''; this.me = null; this.boot = null; Shell.terpasang = false; Router.ganti('#/welcome'); },
  berakhir: function (pesan) { if (!this.me) return; toast(pesan || 'Sesi berakhir. Silakan masuk lagi.', 'peringatan'); this.keluar(); },
  owner: function () { return this.me && (this.me.role === 'owner' || this.me.role === 'demo_owner'); },
  ownerAsli: function () { return this.me && this.me.role === 'owner'; },
  demo: function () { return this.me && this.me.is_demo; },
  beranda: function () { return this.owner() ? '#/admin' : '#/app'; },
  SESUDAH_MASUK: [['auth.boot', {}], ['admin.dash', {}], ['quote.mine', {}], ['saved.list', {}]],
  masuk: function (hasil, ingat, sesudah) {
    if (!sesudah) Data.hapusSemua(); this.simpan(hasil.token, hasil.me, ingat);
    var boot = sesudah && sesudah[0] && sesudah[0].ok ? sesudah[0].data : null; if (boot) this.terapkanBoot(boot);
    var kembali = sessionStorage.getItem('apm_kembali'); sessionStorage.removeItem('apm_kembali');
    Shell.terpasang = false;
    Router.ganti(kembali && kembali.indexOf('welcome') < 0 && kembali.indexOf('login') < 0 ? kembali : this.beranda());
    if (!boot) API.panggil('auth.boot', {}, { diam: true }).then(function (b) { Sesi.terapkanBoot(b); Shell.gambarMenu(); }).catch(function () { });
  }
};

/* ---------------- UI umum ---------------- */
function toast(pesan, jenis) {
  var ikon = { sukses: 'check-circle-2', galat: 'x-circle', peringatan: 'alert-triangle', info: 'info' }[jenis || 'info'] || 'info';
  var el = document.createElement('div'); el.className = 'toast ' + (jenis || 'info'); el.innerHTML = ic(ikon) + '<span>' + h(pesan) + '</span>';
  var w = $('#toast'); w.appendChild(el); while (w.children.length > 3) w.firstChild.remove();
  setTimeout(function () { el.style.transition = 'opacity .3s, transform .3s'; el.style.opacity = 0; el.style.transform = 'translateY(8px)'; setTimeout(function () { el.remove(); }, 320); }, jenis === 'galat' ? 5200 : 3200);
  if (jenis === 'galat') Efek.getar([20, 40, 20]);
}
function galatToast(er) { toast((er && er.message) || 'Terjadi kesalahan.', er && er.code === 'QUOTA' ? 'peringatan' : 'galat'); }
var UI = {
  modal: function (html, opsi) {
    opsi = opsi || {};
    var lapis = document.createElement('div'); lapis.className = 'lapis';
    lapis.innerHTML = '<div class="' + (opsi.laci ? 'laci' : 'modal kaca ' + (opsi.lebar ? 'lebar' : '')) + '" role="dialog" aria-modal="true" style="position:' + (opsi.laci ? 'fixed' : 'relative') + '">' +
      '<button class="btn btn-hantu btn-kecil tutup-x" data-tutup aria-label="Tutup">' + ic('x') + '</button>' + html + '</div>';
    if (opsi.laci) lapis.style.justifyContent = 'flex-end';
    document.body.appendChild(lapis);
    var kotak = lapis.firstChild, tutup = function () { lapis.remove(); document.removeEventListener('keydown', esc); if (opsi.saatTutup) opsi.saatTutup(); };
    var esc = function (e) { if (e.key === 'Escape') tutup(); };
    document.addEventListener('keydown', esc);
    lapis.addEventListener('click', function (e) { if (e.target === lapis || e.target.closest('[data-tutup]')) tutup(); });
    setTimeout(function () { var f = kotak.querySelector('input,select,textarea,button:not([data-tutup])'); if (f) f.focus(); }, 50);
    return { el: kotak, tutup: tutup };
  },
  konfirmasi: function (judul, pesan, label, bahaya) {
    return new Promise(function (ok) {
      var m = UI.modal('<h3>' + h(judul) + '</h3><p class="redup">' + h(pesan) + '</p><div class="baris" style="justify-content:flex-end;margin-top:18px"><button class="btn btn-garis" data-tutup>Batal</button><button class="btn ' + (bahaya ? 'btn-bahaya' : 'btn-utama') + '" data-ya>' + h(label || 'Ya, lanjutkan') + '</button></div>', { saatTutup: function () { ok(false); } });
      m.el.querySelector('[data-ya]').onclick = function () { ok(true); m.tutup(); };
    });
  },
  tanya: function (judul, label, nilai, opsi) {
    opsi = opsi || {};
    return new Promise(function (ok) {
      var m = UI.modal('<h3>' + h(judul) + '</h3>' + (opsi.pesan ? '<p class="redup">' + h(opsi.pesan) + '</p>' : '') + '<form><div class="medan"><label>' + h(label) + '</label>' +
        (opsi.area ? '<textarea name="v">' + h(nilai || '') + '</textarea>' : '<input name="v" value="' + h(nilai || '') + '">') + '</div><div class="baris" style="justify-content:flex-end"><button type="button" class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama">' + h(opsi.tombol || 'Simpan') + '</button></div></form>',
        { saatTutup: function () { ok(null); } });
      m.el.querySelector('form').onsubmit = function (e) { e.preventDefault(); var v = m.el.querySelector('[name=v]').value; m.tutup(); setTimeout(function () { ok(v); }, 0); };
    });
  },
  /* Tombol memuat + tampilkan galat field */
  aksi: function (btn, janji, form) {
    if (btn) btn.classList.add('memuat');
    if (form) UI.bersihkanGalat(form);
    return Promise.resolve(janji).then(function (r) { if (btn) btn.classList.remove('memuat'); return r; }, function (er) {
      if (btn) btn.classList.remove('memuat');
      if (form && er && er.fields) UI.isiGalat(form, er.fields);
      galatToast(er); throw er;
    });
  },
  isiGalat: function (form, fields) { Object.keys(fields || {}).forEach(function (k) { var i = form.querySelector('[name="' + k + '"]'); if (!i) return; var m = i.closest('.medan'); if (!m) return; m.classList.add('salah'); var g = m.querySelector('.galat'); if (!g) { g = document.createElement('div'); g.className = 'galat'; m.appendChild(g); } g.textContent = fields[k]; }); },
  bersihkanGalat: function (form) { $$('.medan.salah', form).forEach(function (m) { m.classList.remove('salah'); var g = m.querySelector('.galat'); if (g) g.textContent = ''; }); },
  form: function (form) { var o = {}; $$('input,select,textarea', form).forEach(function (i) { if (!i.name) return; o[i.name] = i.type === 'checkbox' ? i.checked : i.value; }); return o; },
  medan: function (nama, label, opsi) {
    opsi = opsi || {};
    var tipe = opsi.tipe || 'text', v = opsi.nilai === undefined ? '' : opsi.nilai, atr = (opsi.wajib ? ' required' : '') + (opsi.atr || '') + (opsi.ph ? ' placeholder="' + h(opsi.ph) + '"' : '');
    var input = tipe === 'select' ? '<select name="' + nama + '"' + atr + '>' + opsi.pilihan.map(function (p) { var val = Array.isArray(p) ? p[0] : p, lbl = Array.isArray(p) ? p[1] : p; return '<option value="' + h(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + h(lbl) + '</option>'; }).join('') + '</select>'
      : tipe === 'textarea' ? '<textarea name="' + nama + '"' + atr + '>' + h(v) + '</textarea>'
      : tipe === 'password' ? '<div class="input-ikon">' + ic('lock') + '<input type="password" name="' + nama + '" value="' + h(v) + '"' + atr + '><button type="button" class="mata" data-mata aria-label="Lihat sandi">' + ic('eye') + '</button></div>'
      : opsi.ikon ? '<div class="input-ikon">' + ic(opsi.ikon) + '<input type="' + tipe + '" name="' + nama + '" value="' + h(v) + '"' + atr + '></div>'
      : '<input type="' + tipe + '" name="' + nama + '" value="' + h(v) + '"' + atr + '>';
    return '<div class="medan"><label>' + h(label) + '</label>' + input + (opsi.bantuan ? '<div class="redup kecil">' + h(opsi.bantuan) + '</div>' : '') + '<div class="galat"></div></div>';
  },
  kosong: function (judul, pesan, tombol) { return '<div class="kosong"><div class="orb">' + ic('sparkles', 'besar') + '</div><h3>' + h(judul) + '</h3><p>' + h(pesan) + '</p>' + (tombol || '') + '</div>'; },
  atas: function (judul, sub, aksi) {
    var me = Sesi.me || {}, nb = Sesi.boot ? Sesi.boot.notifBelum : 0;
    return '<header class="atas"><div><h1>' + judul + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div><div class="aksi-atas">' + (aksi || '') +
      '<a href="#/notifikasi" class="gelembung sembunyi-hp" aria-label="Notifikasi">' + ic('bell') + (nb ? '<span class="titik-merah">' + nb + '</span>' : '') + '</a>' +
      '<a href="#/profil" class="akun-cip sembunyi-hp"><span class="ava">' + h(inisial(me.nama)) + '</span><span>' + h(me.nama || 'Akun') + '</span></a></div></header>';
  },
  skelKartu: function (n, tinggi) { var s = ''; for (var i = 0; i < (n || 4); i++) s += '<div class="skel" style="height:' + (tinggi || 180) + 'px"></div>'; return s; },
  sparkline: function (arr, warna) {
    var mx = Math.max.apply(null, arr.concat([1])), w = 100 / Math.max(1, arr.length - 1);
    var pts = arr.map(function (v, i) { return (i * w).toFixed(1) + ',' + (34 - v / mx * 28).toFixed(1); }).join(' ');
    return '<svg class="spark" viewBox="0 0 100 36" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="' + (warna || '#3DA5FF') + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
  }
};
var Kerangka = {
  umum: function () { return '<div class="skel" style="height:48px;width:40%;margin-bottom:22px"></div><div class="skel" style="height:240px;margin-bottom:18px"></div><div class="playlist">' + UI.skelKartu(4, 200) + '</div>'; },
  tabel: function () { return '<div class="skel" style="height:48px;width:40%;margin-bottom:22px"></div><div class="grid4" style="margin-bottom:18px">' + UI.skelKartu(4, 96) + '</div><div class="skel" style="height:360px"></div>'; },
  polos: function () { return '<div style="min-height:60vh;display:flex;align-items:center;justify-content:center"><div class="skel" style="width:420px;height:420px;max-width:90vw;border-radius:28px"></div></div>'; }
};

/* ---------------- Efek: riak, suara, getar, hitung naik, tilt, mode visual ---------------- */
var Efek = {
  suara: false, ctxA: null,
  pasang: function () {
    try { this.suara = localStorage.getItem('apm_suara') === '1'; } catch (e) { }
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.btn, .gelembung, .tag, .segmen button'); if (!b) return;
      var r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'riak'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(function () { s.remove(); }, 600);
      Efek.bunyi(b.classList.contains('btn-utama') || b.classList.contains('btn-ajaib') ? 660 : 520); Efek.getar(8);
    }, { passive: true });
    document.addEventListener('pointermove', function (e) {
      if (document.documentElement.classList.contains('lite') || e.pointerType === 'touch') return;
      var k = e.target.closest && e.target.closest('.tilt'); $$('.tilt.miring').forEach(function (x) { if (x !== k) { x.style.transform = ''; x.classList.remove('miring'); } });
      if (!k) return; var r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      k.classList.add('miring'); k.style.transform = 'perspective(700px) rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg) translateY(-4px)';
    }, { passive: true });
    document.addEventListener('click', function (e) { var m = e.target.closest('[data-mata]'); if (!m) return; var i = m.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; m.innerHTML = ic(i.type === 'password' ? 'eye' : 'eye-off'); });
  },
  bunyi: function (frek) {
    if (!this.suara) return;
    try { this.ctxA = this.ctxA || new (window.AudioContext || window.webkitAudioContext)(); var c = this.ctxA, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = frek || 520; g.gain.setValueAtTime(.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(.06, c.currentTime + .01); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .12);
      o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .13); } catch (e) { }
  },
  getar: function (pola) { if (this.suara && navigator.vibrate) try { navigator.vibrate(pola); } catch (e) { } },
  setSuara: function (on) { this.suara = !!on; try { localStorage.setItem('apm_suara', on ? '1' : '0'); } catch (e) { } if (on) this.bunyi(700); },
  hitung: function (el, ke, format) {
    if (!el) return; format = format || rp;
    var dari = Number(el.dataset.nilai || 0), mulai = performance.now(), dur = document.documentElement.classList.contains('lite') ? 1 : 480;
    el.dataset.nilai = ke;
    function f(t) { var p = Math.min(1, (t - mulai) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = format(Math.round(dari + (ke - dari) * e)); if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  },
  setVisual: function (mode, diam) {
    try { localStorage.setItem('apm_visual', mode); } catch (e) { }
    var lite = mode === 'lite' || (mode === 'auto' && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || matchMedia('(prefers-reduced-motion: reduce)').matches));
    document.documentElement.classList.toggle('lite', lite);
    if (lite) Latar.berhenti(); else Latar.mulai();
    if (!diam) toast(lite ? 'Efek visual: Lite (hemat baterai)' : 'Efek visual: Penuh 5D', 'info');
  }
};

/* ---------------- Latar hidup: partikel, kupu-kupu, parallax, pemantau fps ---------------- */
var Latar = {
  jalan: false, raf: 0, p: [],
  mulai: function () {
    if (this.jalan || document.documentElement.classList.contains('lite')) return;
    var cv = $('#partikel'); if (!cv) return; this.jalan = true;
    var c = cv.getContext('2d'), self = this, dpr = Math.min(2, window.devicePixelRatio || 1);
    function ukur() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    ukur(); window.addEventListener('resize', debounce(ukur, 200));
    this.p = []; for (var i = 0; i < 34; i++) this.p.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .00025 + .00008, f: Math.random() * 6.28, k: i < 3 });
    var hit = [], lalu = performance.now(), cekMulai = performance.now() + 2500, cekSampai = performance.now() + 6000;
    function gambar(t) {
      if (!self.jalan) return;
      var dt = t - lalu; lalu = t;
      if (t > cekMulai && t < cekSampai) { hit.push(dt); if (hit.length > 90) hit.shift(); }
      else if (hit.length >= 90) { var rata = hit.reduce(function (a, b) { return a + b; }, 0) / hit.length; hit = []; if (rata > 28 && (localStorage.getItem('apm_visual') || 'auto') === 'auto') { document.documentElement.classList.add('lite'); self.berhenti(); toast('Mode ringan diaktifkan agar tetap lancar di perangkat ini', 'info'); return; } }
      if (!document.hidden) {
        c.clearRect(0, 0, cv.width, cv.height);
        self.p.forEach(function (q) {
          q.y -= q.v * dt; q.f += dt * .002; if (q.y < -.05) { q.y = 1.05; q.x = Math.random(); }
          var x = (q.x + Math.sin(q.f) * .01) * cv.width, y = q.y * cv.height;
          if (q.k) {   // kupu-kupu kecil neon
            var s = 7 * dpr, kepak = Math.abs(Math.sin(q.f * 3));
            c.save(); c.translate(x, y); c.fillStyle = 'rgba(61,165,255,.75)'; c.shadowColor = '#3DA5FF'; c.shadowBlur = 10 * dpr;
            c.beginPath(); c.ellipse(-s * .6 * kepak, 0, s * .6 * kepak + 1, s * .8, -.4, 0, 6.28); c.ellipse(s * .6 * kepak, 0, s * .6 * kepak + 1, s * .8, .4, 0, 6.28); c.fill(); c.restore();
          } else {
            var a = .35 + Math.sin(q.f * 2) * .3; c.fillStyle = 'rgba(255,255,255,' + Math.max(.05, a) + ')'; c.beginPath(); c.arc(x, y, q.r * dpr, 0, 6.28); c.fill();
          }
        });
      }
      self.raf = requestAnimationFrame(gambar);
    }
    this.raf = requestAnimationFrame(gambar);
  },
  berhenti: function () { this.jalan = false; cancelAnimationFrame(this.raf); var cv = $('#partikel'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); },
  parallax: function () {
    var lap = $$('#latar .parallax'), gerak = function (x, y) { if (document.documentElement.classList.contains('lite')) return; lap.forEach(function (l) { var d = +l.dataset.kedalaman; l.style.transform = 'translate(' + (x * d).toFixed(1) + 'px,' + (y * d).toFixed(1) + 'px)'; }); };
    window.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') gerak(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
    window.addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; gerak(Math.max(-1, Math.min(1, e.gamma / 30)) * .5, Math.max(-1, Math.min(1, (e.beta - 40) / 30)) * .5); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(Latar.raf); else if (Latar.jalan) { Latar.jalan = false; Latar.mulai(); } });
  }
};

/* ---------------- Shell: sidebar + navbar aktif + kapsul bawah ---------------- */
var MENU_KLIEN = [['app', 'house', 'Beranda'], ['kalkulator', 'calculator', 'Kalkulator'], ['studio', 'clapperboard', 'Studio Iklan'], ['proposal', 'file-text', 'Proposal Saya'],
  ['tagihan', 'wallet', 'Tagihan'], ['tersimpan', 'bookmark', 'Tersimpan'], ['notifikasi', 'bell', 'Notifikasi'], ['profil', 'user', 'Profil']];
var MENU_OWNER = [['admin', 'layout-dashboard', 'Dashboard'], ['admin/penawaran', 'trending-up', 'Penawaran & Leads'], ['admin/klien', 'users', 'Klien & Akses'],
  ['admin/katalog', 'layers', 'Katalog & Tarif'], ['admin/tagihan', 'receipt', 'Tagihan Klien'], ['admin/pengaturan', 'settings', 'Pengaturan']];
var Shell = {
  terpasang: false,
  pasang: function () {
    if (this.terpasang && $('#konten')) return;
    $('#app').innerHTML = '<div class="shell"><aside class="samping kaca" aria-label="Menu utama"></aside><div class="utama"><div id="spanduk"></div><div id="konten"></div></div></div><nav class="kapsul-bawah" aria-label="Navigasi"></nav>';
    this.terpasang = true; this.gambarMenu();
    var app = $('#app');
    app.addEventListener('submit', function (e) { if (e.target.matches('.cari-menu')) { e.preventDefault(); var v = e.target.querySelector('input').value.trim(); Router.pergi('#/app' + (v ? '?cari=' + encodeURIComponent(v) : '')); } });
    ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {   // prefetch niat
      app.addEventListener(ev, function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
        var id = Router.parse(a.getAttribute('href')).id, d = Halaman[id];
        if (!d || !d.muat || Date.now() - (Shell.niat[id] || 0) < 30000) return; Shell.niat[id] = Date.now(); Data.prefetch(d.muat({}), true);
      }, { passive: true });
    });
  },
  niat: {},
  gambarMenu: function () {
    var sp = $('.samping'); if (!sp) return;
    var me = Sesi.me || {}, b = Sesi.boot || {}, nb = b.notifBelum || 0, tg = b.tagihanBelum || 0, owner = Sesi.owner();
    var item = function (m) { var badge = m[0] === 'notifikasi' && nb ? '<span class="titik-merah">' + nb + '</span>' : m[0] === 'tagihan' && tg ? '<span class="titik-merah">' + tg + '</span>' : ''; return '<a href="#/' + m[0] + '" data-id="' + m[0] + '">' + ic(m[1]) + '<span>' + m[2].toUpperCase() + '</span>' + badge + '</a>'; };
    sp.innerHTML = '<a class="merek" href="' + Sesi.beranda() + '"><span class="logo">' + ic('sparkles') + '</span><span><b>APM STUDIO</b><small>Estimator & Ad Mockup</small></span></a>' +
      '<div class="kapsul-cepat"><button class="gelembung" data-bagikan aria-label="Bagikan">' + ic('share-2') + '</button><a class="gelembung" href="#/tersimpan" aria-label="Tersimpan">' + ic('bookmark') + '</a>' +
      '<a class="gelembung" href="#/notifikasi" aria-label="Notifikasi">' + ic('bell') + (nb ? '<span class="titik-merah">' + nb + '</span>' : '') + '</a><a class="gelembung" href="' + Sesi.beranda() + '" aria-label="Beranda">' + ic('house') + '</a></div>' +
      '<form class="cari-menu" role="search"><input placeholder="Cari preset…" aria-label="Cari preset"><span>' + ic('search') + '</span></form>' +
      '<nav class="menu"><span class="pil-aktif"></span>' + (owner ? '<div class="menu-judul">Owner</div>' + MENU_OWNER.map(item).join('') + '<div class="menu-judul">Studio</div>' : '<div class="menu-judul">Menu</div>') +
      MENU_KLIEN.filter(function (m) { return !(owner && (m[0] === 'tagihan')); }).map(item).join('') + '</nav>' +
      '<div class="kaki"><div class="kutipan kaca-gelap">' + ic('info', 'kecil') + ' Ingin rilis Android & iOS sekaligus? PWA atau Flutter bisa hemat 30–50% biaya.</div>' +
      '<button class="btn btn-hantu btn-kecil penuh" data-keluar style="margin-top:10px;color:#FECACA">' + ic('log-out') + ' Keluar</button></div>';
    var kb = $('.kapsul-bawah'), daftar = owner ? [['admin', 'layout-dashboard', 'Dashboard'], ['admin/penawaran', 'trending-up', 'Leads'], ['kalkulator', 'calculator', 'Hitung'], ['studio', 'clapperboard', 'Studio'], ['profil', 'user', 'Akun']]
      : [['app', 'house', 'Beranda'], ['kalkulator', 'calculator', 'Hitung'], ['studio', 'clapperboard', 'Studio'], ['notifikasi', 'bell', 'Notif'], ['profil', 'user', 'Akun']];
    kb.innerHTML = '<span class="pil-aktif"></span>' + daftar.map(function (m) { return '<a href="#/' + m[0] + '" data-id="' + m[0] + '">' + ic(m[1]) + '<span>' + m[2] + '</span>' + (m[0] === 'notifikasi' && nb ? '<span class="titik-merah">' + nb + '</span>' : '') + '</a>'; }).join('');
    sp.querySelector('[data-keluar]').onclick = function () { UI.konfirmasi('Keluar?', 'Anda akan keluar dari akun ini.', 'Keluar').then(function (y) { if (y) Sesi.keluar(); }); };
    sp.querySelector('[data-bagikan]').onclick = function () { bagikan('APM Estimator & Ad Mockup Studio', '#/welcome', 'Hitung harga aplikasimu & lihat iklannya hidup'); };
    var sb = $('#spanduk');
    if (sb) sb.innerHTML = me.is_demo ? '<div class="spanduk-demo"><span class="titik"></span><div style="flex:1;min-width:0"><b>MODE DEMO</b> <span class="redup kecil">— sisa ' + sisaJam(me.demo_expires) + '. ' +
      (me.role === 'demo_owner' ? 'Panel Owner hanya bisa dilihat; data internal disamarkan.' : 'Daftar untuk menyimpan permanen.') + '</span></div>' +
      (me.role === 'demo' ? '<a class="btn btn-ajaib btn-kecil" href="#/daftar-permanen">Daftar Sekarang</a>' : '<button class="btn btn-garis btn-kecil" data-keluar2>Keluar Demo</button>') + '</div>' : '';
    var k2 = sb && sb.querySelector('[data-keluar2]'); if (k2) k2.onclick = function () { Sesi.keluar(); };
    if (Router.saatIni) this.aktifkan(Router.saatIni.id);
  },
  aktifkan: function (id) {
    var kunciMenu = id.indexOf('admin/') === 0 ? id : id.split('/')[0];
    [['.menu', 'y'], ['.kapsul-bawah', 'x']].forEach(function (p) {
      var wadah = $(p[0]); if (!wadah) return;
      var pil = wadah.querySelector('.pil-aktif'), aktif = null;
      $$('a[data-id]', wadah).forEach(function (a) { var on = a.dataset.id === kunciMenu; a.classList.toggle('aktif', on); if (on) { aktif = a; a.setAttribute('aria-current', 'page'); } else a.removeAttribute('aria-current'); });
      if (!pil) return;
      if (!aktif) { pil.style.opacity = 0; return; }
      pil.style.opacity = 1;
      if (p[1] === 'y') pil.style.transform = 'translateY(' + aktif.offsetTop + 'px)';
      else { pil.style.width = aktif.offsetWidth + 'px'; pil.style.transform = 'translateX(' + aktif.offsetLeft + 'px)'; }
    });
  }
};
function sisaJam(iso) { var j = Math.max(0, (new Date(iso) - Date.now()) / 3600000); return j >= 1 ? Math.floor(j) + ' jam' : Math.max(1, Math.round(j * 60)) + ' menit'; }

/* ---------------- Router instan ---------------- */
var Halaman = {};
var Router = {
  seq: 0, saatIni: null,
  daftar: function (id, def) { Halaman[id] = def; },
  parse: function (hash) {
    var hs = String(hash === undefined ? location.hash : hash).replace(/^#\/?/, ''), bagian = hs.split('?'), parts = bagian[0].split('/').filter(Boolean).map(decodeURIComponent), q = {};
    (bagian[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
    var id = parts.length > 1 && Halaman[parts[0] + '/' + parts[1]] ? parts[0] + '/' + parts[1] : (parts[0] || '');
    return { id: id, params: parts.slice(id.split('/').length), q: q };
  },
  pergi: function (hash) { if (location.hash === hash) this.tampilkan(); else location.hash = hash; },
  ganti: function (hash) { if (location.hash === hash) this.tampilkan(); else location.replace(location.href.split('#')[0] + hash); },
  segarkanDiam: debounce(function () { Router.tampilkan({ diam: true }); }, 120),
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var r = this.parse(), def = Halaman[r.id];
    if (!r.id) return this.ganti(Sesi.me ? Sesi.beranda() : '#/welcome');
    if (!def) { toast('Halaman tidak ditemukan', 'peringatan'); return this.ganti(Sesi.me ? Sesi.beranda() : '#/welcome'); }
    if (!def.publik && !Sesi.me) { try { sessionStorage.setItem('apm_kembali', location.hash); } catch (e) { } return this.ganti('#/welcome'); }
    if (def.tamuSaja && Sesi.me) return this.ganti(Sesi.beranda());
    if (def.peran && def.peran.indexOf(Sesi.me.role) < 0) { toast('Halaman ini khusus ' + (def.peran.indexOf('owner') > -1 ? 'Owner' : 'akun terdaftar'), 'peringatan'); return this.ganti(Sesi.beranda()); }
    var seq = ++this.seq, self = this, diam = opsi.diam && this.saatIni && this.saatIni.id === r.id;
    this.saatIni = r;
    var wadah;
    if (def.shell) { Shell.pasang(); Shell.aktifkan(r.id); wadah = $('#konten'); }
    else { Shell.terpasang = false; wadah = $('#app'); if (!diam && wadah.dataset.hal !== r.id) wadah.innerHTML = ''; wadah.dataset.hal = r.id; }
    document.title = (typeof def.judul === 'function' ? def.judul(r) : def.judul || 'APM Studio') + ' — APM Studio';
    var el = document.createElement('div'); el.className = 'isi-hal';
    var nanti = [], dengar = [];
    var ctx = { el: el, q: r.q, params: r.params, id: r.id, diam: diam,
      basi: function () { return seq !== self.seq; },
      nanti: function (fn) { nanti.push(fn); },
      on: function (tipe, sel, fn) { el.addEventListener(tipe, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(e, t); }); } };
    var skelT = diam ? null : setTimeout(function () { if (seq !== self.seq) return; var s = document.createElement('div'); s.className = 'isi-hal'; s.innerHTML = (def.kerangka ? (Kerangka[def.kerangka] || Kerangka.umum)() : Kerangka.umum()); wadah.innerHTML = ''; wadah.appendChild(s); }, 90);
    Promise.resolve().then(function () { return def.render(ctx); }).catch(function (er) {
      if (er && er.code === 'AUTH_REQUIRED') return;
      el.innerHTML = (def.shell ? UI.atas('Ups…') : '') + '<div class="kaca panel">' + UI.kosong('Gagal memuat', (er && er.message) || 'Terjadi kesalahan.', '<button class="btn btn-utama" onclick="Router.tampilkan()">' + ic('refresh-cw') + ' Coba lagi</button>') + '</div>';
    }).then(function () {
      clearTimeout(skelT); if (seq !== self.seq) return;
      var tukar = function () {
        var y = window.scrollY; wadah.innerHTML = '';
        if (diam) el.classList.remove('isi-hal');
        wadah.appendChild(el); window.scrollTo(0, diam ? y : 0);
        nanti.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
        if (def.shell) Shell.aktifkan(r.id);
      };
      var vt = !diam && document.startViewTransition && !document.documentElement.classList.contains('lite') && def.shell;
      if (vt) { el.style.animation = 'none'; try { var vtx = document.startViewTransition(tukar); [vtx.ready, vtx.finished, vtx.updateCallbackDone].forEach(function (pr) { if (pr) pr.catch(function () { }); }); } catch (e) { tukar(); } } else tukar();
    });
  }
};

/* ---------------- PWA: pasang ke layar utama ---------------- */
var PWA = {
  prompt: null,
  daftar: function () {
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(function () { });
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.prompt = e; $$('[data-pasang]').forEach(function (b) { b.hidden = false; }); });
  },
  bisa: function () { return !!this.prompt; },
  pasang: function () {
    if (this.prompt) { this.prompt.prompt(); this.prompt.userChoice.then(function (c) { if (c.outcome === 'accepted') toast('Aplikasi dipasang!', 'sukses'); PWA.prompt = null; }); return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    UI.modal('<h3>' + ic('smartphone') + ' Pasang Aplikasi</h3><p class="redup">' + (ios ? 'Di Safari: ketuk tombol <b>Bagikan</b> lalu pilih <b>Tambah ke Layar Utama</b>.' :
      'Di Chrome HP: ketuk menu ⋮ lalu <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>. Di laptop: klik ikon pasang di kolom alamat.') + '</p>');
  }
};

/* ---------------- Polling adaptif (hanya saat tab terlihat) ---------------- */
var Polling = { aktifTerakhir: Date.now(), t: 0,
  mulai: function () {
    ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { Polling.aktifTerakhir = Date.now(); }, { passive: true }); });
    var jalan = function () {
      var jeda2 = Date.now() - Polling.aktifTerakhir > 120000 ? 180000 : 60000;
      Polling.t = setTimeout(function () {
        if (!document.hidden && Sesi.me) API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
          var lama = Sesi.boot || {}; Sesi.terapkanBoot(b);
          if (lama.notifBelum !== b.notifBelum || lama.tagihanBelum !== b.tagihanBelum) Shell.gambarMenu();
        }).catch(function () { });
        jalan();
      }, jeda2);
    };
    jalan();
  } };

/* ---------------- Mulai aplikasi ---------------- */
function siapkanMock() {
  return muatSkrip('./js/seed.js').then(function () { return muatSkrip('./js/logika-aksi.js'); }).then(function () { return muatSkrip('./js/mock.js'); })
    .then(function () { API.transport = CC.pasangMock(); });
}
document.addEventListener('DOMContentLoaded', function () {
  Efek.pasang(); Latar.parallax(); Latar.mulai();
  var mulai = function () {
    Sesi.muat(); Pub.pulihkan();
    if (Sesi.me) { var b = Sesi.bootTersimpan(); if (b) Sesi.terapkanBoot(b); Data.pulihkanSesi(); }
    window.addEventListener('hashchange', function () { Router.tampilkan(); });
    Router.tampilkan();
    if (Sesi.me) API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
      var lama = Sesi.boot; Sesi.terapkanBoot(b); if (!lama || hashData(lama) !== hashData(b)) Shell.gambarMenu();
    }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
    Pub.siap().catch(function () { });
    API.hangatkan('app'); PWA.daftar(); Polling.mulai();
  };
  if (MOCK) siapkanMock().then(mulai, function (e) { document.body.insertAdjacentHTML('beforeend', '<p style="color:#fff;padding:20px">' + h(e.message) + '</p>'); });
  else mulai();
});
