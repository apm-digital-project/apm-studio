"""Uji browser mode pratinjau lokal (desktop & HP). Jalankan: python3 test/e2e.py"""
import asyncio, os, sys, time
from playwright.async_api import async_playwright

URL = 'http://localhost:8080/'
OUT = '/home/claude/apm-studio/test/shots'
os.makedirs(OUT, exist_ok=True)
galat = []

async def jalan(p, nama, lebar, tinggi, hp=False):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': lebar, 'height': tinggi}, device_scale_factor=1, is_mobile=hp, has_touch=hp)
    await ctx.route('https://fonts.googleapis.com/**', lambda r: r.abort())
    pg = await ctx.new_page()
    pg.on('console', lambda m: galat.append(f'[{nama}] console.{m.type}: {m.text}') if m.type in ('error',) else None)
    pg.on('pageerror', lambda e: galat.append(f'[{nama}] pageerror: {e}'))
    async def shot(n):
        await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'{OUT}/{nama}-{n}.png')
    async def ukur(label, aksi, tunggu):
        t0 = time.time(); await aksi(); await pg.wait_for_selector(tunggu, timeout=8000); dt = (time.time() - t0) * 1000
        print(f'  [{nama}] {label}: {dt:.0f} ms'); return dt

    await pg.goto(URL + '#/welcome'); await pg.wait_for_selector('.sambut h1'); await shot('01-sambutan')
    await ukur('Coba Demo → beranda', lambda: pg.click('[data-demo="klien"]'), '.trending')
    await shot('02-beranda')
    await ukur('Beranda → kalkulator', lambda: pg.goto(URL + '#/kalkulator?preset=kasir-pos-pwa'), '[data-total]')
    await pg.wait_for_timeout(800)
    total = await pg.inner_text('[data-total]'); print(f'  [{nama}] total kasir di kalkulator: {total}')
    if total.strip() != 'Rp8.040.000': galat.append(f'[{nama}] total kasir salah: {total}')
    await shot('03-kalkulator')
    # toggle modul & ukur waktu hitung ulang
    await pg.evaluate("window.__waktu=[];window.__ukurKalk=function(ms){window.__waktu.push(ms)}")
    await pg.evaluate("var i=document.querySelector('[data-modul-kode=C03]');i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))")
    await pg.wait_for_timeout(600)
    w = await pg.evaluate('window.__waktu'); print(f'  [{nama}] hitung ulang setelah toggle: {w} ms')
    total2 = await pg.inner_text('[data-total]'); print(f'  [{nama}] total setelah tambah QRIS: {total2}')
    await pg.locator('[data-paham]').check(force=True)
    await pg.fill('[name=k_nama]', 'Budi Santoso'); await pg.fill('[name=k_usaha]', 'Kopi Senja')
    await ukur('Simpan proposal', lambda: pg.click('[data-ringkas] [data-simpan]'), '.lapis .kosong')
    await shot('04-tersimpan')
    await pg.click('.lapis a[href^="#/q/"]'); await pg.wait_for_selector('.dok'); await shot('05-proposal')
    await pg.goto(URL + '#/studio'); await pg.wait_for_selector('[data-iklan]'); await pg.wait_for_timeout(2500); await shot('06-studio')
    await pg.click('[data-adegan="3"]'); await pg.wait_for_timeout(1500); await shot('07-studio-cara-pakai')
    await pg.click('[data-ai]'); await pg.wait_for_selector('.kartu-hook'); await shot('08-studio-ai')
    await ukur('Kembali ke beranda (cache)', lambda: pg.goto(URL + '#/app'), '.trending')
    await ukur('Proposal saya', lambda: pg.goto(URL + '#/proposal'), '.isi-hal h1')
    await shot('09-proposal-saya')
    await pg.goto(URL + '#/profil'); await pg.wait_for_selector('[data-visual]'); await shot('10-profil')
    # keluar & masuk owner
    await pg.evaluate("Sesi.keluar()"); await pg.wait_for_selector('.sambut')
    await pg.goto(URL + '#/login'); await pg.fill('[name=email]', 'owner@demo.local'); await pg.fill('[name=password]', 'owner12345')
    await ukur('Login owner → dashboard', lambda: pg.click('[data-form=login] .btn-utama'), '.kpi')
    await shot('11-admin-dashboard')
    for i, r in enumerate(['admin/penawaran', 'admin/klien', 'admin/katalog', 'admin/katalog?tab=preset', 'admin/tagihan', 'admin/pengaturan', 'admin/pengaturan?tab=notif']):
        await pg.goto(URL + '#/' + r); await pg.wait_for_selector('.isi-hal h1'); await pg.wait_for_timeout(400)
        await shot(f'{12+i:02d}-' + r.replace('/', '-').replace('?', '-').replace('=', ''))
    await pg.goto(URL + '#/admin/penawaran'); await pg.wait_for_selector('[data-buka]'); await pg.click('tr[data-buka]'); await pg.wait_for_selector('.laci'); await shot('19-laci-penawaran')
    await pg.goto(URL + '#/p/absensi-qr-sekolah'); await pg.wait_for_selector('[data-iklan]'); await pg.wait_for_timeout(1800); await shot('20-landing-p')
    await b.close()

async def main():
    async with async_playwright() as p:
        await jalan(p, 'desktop', 1440, 900)
        await jalan(p, 'hp', 390, 844, hp=True)
    print('\n'.join(galat) if galat else 'Tanpa galat konsol')

asyncio.run(main())
