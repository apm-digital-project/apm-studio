# APM Estimator & Ad Mockup Studio — v1.0.0

Aplikasi web (PWA) milik APM Digital / Kingprofit Digital untuk:
- menghitung estimasi harga aplikasi (29 modul, 6 platform, 4 tier, aturan modul, termin otomatis),
- membuat iklan mockup bergerak 5 scene (ekspor PNG & video),
- membuat proposal `#/q/KODE`, closing lewat WhatsApp, menerbitkan tagihan termin, dan kwitansi ber-QR.

> **Catatan arsitektur:** PRD v1.1 menulis backend Supabase. Sesuai permintaan terakhir, aplikasi ini dibangun dengan
> **Google Apps Script + Google Sheets (backend REST API)** dan **GitHub Pages (frontend)**. Semua fitur inti PRD dipindahkan ke arsitektur ini.

---

## 1. Isi folder

```
apm-studio/
├── backend/                 ← ditempel ke Google Apps Script (5 berkas)
│   ├── appsscript.json      pengaturan proyek (zona waktu Makassar, izin)
│   ├── Kode.gs              pintu masuk API, cache 2 lapis, mesin DB Sheets, setup, pemicu, Fonnte/email
│   ├── Logika_Harga.gs      rumus harga & termin (SALINAN frontend/js/logika-harga.js)
│   ├── Logika_Aksi.gs       semua fitur/aksi (SALINAN frontend/js/logika-aksi.js)
│   └── Seed.gs              data awal (SALINAN frontend/js/seed.js)
├── frontend/                ← dikirim ke GitHub Pages
│   ├── index.html, manifest.json, sw.js
│   ├── css/app.css          design system "Aurora 5D"
│   ├── js/config.js         HANYA berisi GAS_API_URL
│   ├── js/core.js           API, cache SWR, batch, sesi, router, navbar aktif, efek 5D, PWA
│   ├── js/halaman-*.js      halaman publik, klien, admin
│   ├── js/studio.js         mesin iklan 5 scene (canvas)
│   ├── js/mock.js           mode pratinjau lokal (tanpa backend)
│   └── assets/              ikon & gambar sampul preset
├── tools/                   build-gas.js (salin logika ke .gs), build-ikon.js
└── test/                    uji logika, simulator GAS, uji browser
```

**Penting:** logika harga & aksi ditulis SEKALI di `frontend/js/` lalu disalin ke `backend/*.gs` dengan `node tools/build-gas.js`.
Jika Anda mengubah logika, jalankan perintah itu lalu tempel ulang berkas `.gs` yang berubah.

## 2. Coba dulu tanpa backend (mode pratinjau lokal)

Biarkan `frontend/js/config.js` berisi `GAS_API_URL: ''`. Aplikasi otomatis berjalan dengan data contoh di browser.
- Cara tercepat: buka folder `frontend` dan jalankan `python -m http.server 8080`, lalu buka `http://localhost:8080`.
- Akun Owner pratinjau: **owner@demo.local / owner12345** (atau tombol *Demo Owner* / *Coba Demo*).
- Data pratinjau hanya tersimpan di browser itu. Reset dari *Profil → reset data*.

## 3. Pasang sungguhan (ringkas)

Ikuti halaman **Panduan Pasang APM Studio** (artifact) — berisi tombol salin nama & isi setiap berkas.

1. Buat proyek di script.google.com, tampilkan `appsscript.json`, tempel 5 berkas `backend/`.
2. Jalankan `setupAppEnvironment` sekali → catat **email & sandi Owner** dari Log (tampil sekali).
3. Deploy → Aplikasi web (Jalankan sebagai: Saya, Akses: **Siapa saja**) → salin URL `/exec`.
4. Isi URL itu di `frontend/js/config.js`, kirim folder `frontend` ke GitHub, aktifkan GitHub Pages.
5. Masuk sebagai Owner → *Profil* ganti sandi → *Pengaturan → Umum* isi **APP_URL** dan **nomor WA** → cek harga di *Katalog & Tarif*.

Fungsi pemeliharaan di editor Apps Script: `bersihkanCache()` (setelah edit langsung di Sheets), `resetSandiOwner()`,
`rotasiSecretSesi()` (keluarkan semua sesi), `matikanKeepWarm()`, `migrasiDariSpreadsheetLama(idLama, true)` (dry-run migrasi).

## 4. Peran & akses

| Peran | Cara masuk | Bisa |
|---|---|---|
| Owner | email + sandi (dibuat setup) | semua menu Owner + klien, override harga (wajib alasan), terbit tagihan, verifikasi bayar |
| Klien (member) | Daftar | kalkulator, simpan proposal, studio iklan, tagihan & bukti bayar, kwitansi |
| Demo klien | tombol *Coba Demo* (24 jam) | seperti klien dengan batas: 3 simulasi, 2 AI, ekspor berwatermark; bisa *Simpan permanen* |
| Demo Owner | tombol *Demo Owner* | melihat panel Owner; data internal disamarkan, hanya data demo, semua perubahan ditolak server |
| Klien VIP / publik | link `#/q/KODE`, `#/p/preset` | melihat proposal / landing, menyetujui estimasi, cek kwitansi |

## 5. Keamanan (gas-rahasia-script-properties)

- Semua rahasia di **Script Properties**: `SESSION_SECRET`, `QR_SECRET`, `PEPPER`, `FONNTE_TOKEN`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`. Tidak ada di kode, Sheets, atau browser.
- Sandi: HMAC-SHA256 iteratif + salt per akun + PEPPER. Salah 5× → dikunci 5 menit.
- Token sesi HMAC tanpa penyimpanan, diperpanjang otomatis; akun ditangguhkan langsung ditolak.
- Harga **selalu dihitung ulang di server** (harga kiriman browser diabaikan). Data margin internal tidak pernah dikirim ke klien/publik.
- Kwitansi: QR berisi tanda tangan HMAC; halaman `#/kwitansi/...` memeriksa keasliannya.
- Anti formula-injection pada sel Sheets; frontend memakai POST `text/plain` (tanpa preflight CORS).

## 6. Kecepatan (gas-scale-turbo2) — hasil uji

Uji browser dengan backend GAS asli di simulator + latensi buatan 800 ms per panggilan:

| Momen | Hasil |
|---|---|
| Login Owner → dashboard | 1 panggilan (login + boot + data dashboard sekaligus) |
| Coba Demo → beranda | 1 panggilan |
| Kembali ke menu yang pernah dibuka | 0 panggilan, ±90 ms |
| Buka menu baru | 1 panggilan (batch) |
| Simpan proposal → daftar terbarui | 1 panggilan |
| Muat ulang (F5) | tampil ±140 ms dari cache sesi, data disegarkan di latar |
| Hitung ulang kalkulator saat centang modul | < 1 ms |
| Server: baca ulang tanpa perubahan | 0 baca Sheets (cache) · simpan 1 penawaran: 0 baca, 3 tulis |

## 7. Notifikasi WA & email (gas-notifikasi-wa-crm)

Transaksi hanya menulis ke tab `ANTRIAN` (tidak menunggu). Pemicu tiap 1 menit mengirim lewat Fonnte (WA) dan MailApp (email), maksimal 3 percobaan.
Kejadian: lead baru, proposal disetujui, tagihan terbit, bukti bayar masuk, status pembayaran, pengingat H-3/H-0, atur ulang sandi.
Teks pesan bisa diedit di *Pengaturan → Notifikasi*.

## 8. Tagihan & pembayaran (gas-tagihan-pembayaran)

Penawaran berstatus Disetujui/Deal → Owner menerbitkan termin terpilih (1 baris per termin) → klien unggah **1 bukti untuk beberapa tagihan** →
Owner verifikasi 1 klik (semua-atau-tidak) → nomor kwitansi `KW-2026-000001` + QR HMAC, dicetak dari browser. Kelebihan transfer dicatat di tagihan terakhir.
Pemicu harian 07.00: tandai terlambat, kirim pengingat, tutup sesi demo kedaluwarsa.

## 9. Pemetaan PRD → status

Sudah dibangun: FR-G01–G08, FR-A01–A03, FR-B01–B08, FR-C01–C07 (video WebM/MP4 sesuai dukungan browser), FR-D01–D04, FR-E01–E04, FR-E06–E08, FR-E09,
FR-E10 (notifikasi Owner di aplikasi + WA/email), FR-E11–E16, FR-E19, FR-K01–K07, FR-V01–V06, FR-V07 (suara/getar), FR-V08 (intro huruf sekali per sesi).

Belum / berbeda:
- **FR-G09 Login Google & FR-G10 2FA** (P1) belum dibuat.
- **FR-A04 Embed `/embed`** (P1) belum dibuat. **Open Graph dinamis per preset** tidak bisa di GitHub Pages (halaman statis).
- **FR-C06 MP4 via FFmpeg.wasm** tidak dipakai; video direkam MP4 bila browser mendukung, selain itu WebM. **FR-C08 musik & subtitle** (P2) belum.
- **FR-E05 sinkron Google Sheets** tidak diperlukan (data memang di Sheets). **FR-E18 backup/impor** (P2): cukup *File → Buat salinan* spreadsheet; tersedia fungsi migrasi.
- **FR-E20 lihat sebagai klien** (P2) belum; Owner bisa memakai *Demo Owner*/*Coba Demo* di jendela lain.
- **Batas 5 sesi demo per IP**: Apps Script tidak bisa membaca IP pengunjung, diganti batas global 120 sesi demo per jam.
- **Undang klien**: lewat link pendaftaran yang dikirim ke WA (bukan kode undangan email).
- Sesi demo kedaluwarsa **ditandai** dan proposalnya dibatalkan (tidak dihapus dari Sheets).
- Verifikasi email saat daftar **mati secara bawaan** (`verify_email`), bisa dinyalakan di *Pengaturan → Demo & Akses*.
- Harga 29 modul di `seed.js` adalah **angka awal** yang dicocokkan dengan 3 simulasi acuan PRD. Ganti sesuai Rate Card resmi di *Katalog & Tarif*.

## 10. Menjalankan uji

```bash
node test/uji-logika.js          # 49 uji logika (harga acuan, kuota, keamanan, tagihan, kwitansi)
node tools/build-gas.js && node test/sim-gas.js   # simulator Apps Script: setup idempoten, cache, batch, rahasia
cd frontend && python3 -m http.server 8080 &       # lalu:
python3 test/e2e.py               # uji browser desktop & HP (mode pratinjau)
node test/server-gas.js 800 & python3 test/e2e-gas.py   # uji browser dengan backend GAS tiruan + latensi
```
