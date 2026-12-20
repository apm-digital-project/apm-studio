/* Menyalin logika bersama ke berkas .gs (jalankan: node tools/build-gas.js) */
const fs = require('fs'), path = require('path'), R = p => path.join(__dirname, '..', p);
const map = { 'frontend/js/logika-harga.js': 'backend/Logika_Harga.gs', 'frontend/js/seed.js': 'backend/Seed.gs', 'frontend/js/logika-aksi.js': 'backend/Logika_Aksi.gs' };
Object.entries(map).forEach(([src, dst]) => {
  const head = '/* BERKAS HASIL SALINAN dari ' + src + ' — jangan diedit langsung di sini. */\n';
  fs.writeFileSync(R(dst), head + fs.readFileSync(R(src), 'utf8')); console.log('✔ ' + dst);
});
fs.writeFileSync(R('backend/appsscript.json'), JSON.stringify({ timeZone: 'Asia/Makassar', dependencies: {}, exceptionLogging: 'STACKDRIVER', runtimeVersion: 'V8',
  oauthScopes: ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive', 'https://www.googleapis.com/auth/script.external_request',
    'https://www.googleapis.com/auth/script.send_mail', 'https://www.googleapis.com/auth/script.scriptapp', 'https://www.googleapis.com/auth/userinfo.email'],
  webapp: { executeAs: 'USER_DEPLOYING', access: 'ANYONE_ANONYMOUS' } }, null, 2));
console.log('✔ backend/appsscript.json');
