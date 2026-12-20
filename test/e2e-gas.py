"""Uji frontend memakai backend GAS asli (simulator) dengan latensi 800 ms — hitung panggilan per langkah."""
import asyncio, json, time, urllib.request
from playwright.async_api import async_playwright
URL='http://localhost:8080/'
def log(): return json.loads(urllib.request.urlopen('http://localhost:8099/log').read())
async def main():
    sandi=open('/tmp/sandi-owner.txt').read().strip()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1366,'height':860}); err=[]
        pg.on('pageerror', lambda e: err.append(str(e)))
        await pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
        await pg.route('**/js/config.js*', lambda r: r.fulfill(body="window.CONFIG={GAS_API_URL:'http://localhost:8099/exec'};", content_type='application/javascript'))
        async def langkah(label, aksi, tunggu):
            log(); t0=time.time(); await aksi(); await pg.wait_for_selector(tunggu, timeout=15000); dt=(time.time()-t0)*1000; await pg.wait_for_timeout(1200)
            print(f'{label:38s} {dt:6.0f} ms  panggilan: {log()}')
        await langkah('Buka sambutan', lambda: pg.goto(URL+'#/welcome'), '.sambut h1')
        await langkah('Coba Demo → beranda', lambda: pg.click('[data-demo="klien"]'), '.trending')
        await langkah('Beranda → kalkulator (preset)', lambda: pg.goto(URL+'#/kalkulator?preset=kasir-pos-pwa'), '[data-total]')
        print('   total:', await pg.inner_text('[data-total]'))
        await pg.locator('[data-paham]').check(force=True)
        await langkah('Simpan proposal', lambda: pg.click('[data-ringkas] [data-simpan]'), '.lapis .kosong')
        await pg.click('.lapis [data-tutup]')
        await langkah('Ke Proposal Saya', lambda: pg.goto(URL+'#/proposal'), '.isi-hal h1')
        await langkah('Kembali ke beranda (pernah dibuka)', lambda: pg.goto(URL+'#/app'), '.trending')
        await langkah('Muat ulang (F5) di beranda', lambda: pg.reload(), '.trending')
        await pg.evaluate('Sesi.keluar()'); await pg.wait_for_selector('.sambut')
        await pg.goto(URL+'#/login'); await pg.fill('[name=email]','owner@apm.test'); await pg.fill('[name=password]', sandi)
        await langkah('Login owner → dashboard', lambda: pg.click('[data-form=login] .btn-utama'), '.kpi')
        await langkah('Dashboard → Penawaran', lambda: pg.goto(URL+'#/admin/penawaran'), '.tab-bar')
        await langkah('Penawaran → Dashboard (cache)', lambda: pg.goto(URL+'#/admin'), '.kpi')
        print('galat halaman:', err or 'tidak ada')
        await b.close()
asyncio.run(main())
