/* Membangun sprite ikon SVG (Lucide, lisensi ISC) → frontend/js/ikon.js */
const fs = require('fs'), path = require('path');
const nama = ['house','calculator','clapperboard','file-text','bookmark','bell','user','share-2','search','sparkles','play','pause','skip-back','skip-forward',
 'rotate-ccw','download','image','video','message-circle','check','check-circle-2','x','x-circle','alert-triangle','info','lock','unlock','log-out','log-in',
 'settings','layout-dashboard','users','package','layers','receipt','wallet','upload','copy','eye','eye-off','chevron-right','chevron-left','chevron-down',
 'plus','minus','trash-2','pencil','refresh-cw','volume-2','volume-x','smartphone','monitor','zap','shield-check','clock','calendar','trending-up',
 'bar-chart-3','filter','send','wand-2','star','arrow-right','arrow-left','menu','qr-code','printer','link','external-link','gauge','history','key-round',
 'palette','sun','moon','wifi-off','store','school','bike','shopping-bag','brain','coffee','circle-help','badge-percent','file-down','sliders-horizontal','mail'];
const dir = path.join(__dirname, 'node_modules/lucide-static/icons');
let sym = '', hilang = [];
nama.forEach(n => {
  const f = path.join(dir, n + '.svg'); if (!fs.existsSync(f)) { hilang.push(n); return; }
  const isi = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
  sym += '<symbol id="i-' + n + '" viewBox="0 0 24 24">' + isi + '</symbol>';
});
const out = '/* Sprite ikon Lucide (ISC License) — dibangun oleh tools/build-ikon.js */\n(function(){var d=document.createElement("div");d.style.display="none";d.innerHTML=' +
  JSON.stringify('<svg xmlns="http://www.w3.org/2000/svg">' + sym + '</svg>') + ';document.body.insertBefore(d,document.body.firstChild);})();\n' +
  'function ic(n,c){return \'<svg class="ic \'+(c||"")+\'" aria-hidden="true"><use href="#i-\'+n+\'"/></svg>\';}\n';
fs.writeFileSync(path.join(__dirname, '../frontend/js/ikon.js'), out);
console.log('ikon:', nama.length - hilang.length, 'hilang:', hilang.join(','), (out.length / 1024).toFixed(1) + ' KB');
