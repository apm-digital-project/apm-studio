/* Server Node yang membungkus simulator GAS: POST /exec → doPost (latensi buatan). node test/server-gas.js [latensi_ms] */
const http = require('http'), sim = require('./sim-gas.js');
const LAT = Number(process.argv[2] || 600); let log = [];
sim.eks(() => sim.ctx.setupAppEnvironment());
const sandi = (sim.mocks.Logger.isi.find(s => s.includes('AKUN OWNER')) || '').match(/sandi (\S+)/)[1];
require('fs').writeFileSync('/tmp/sandi-owner.txt', sandi);
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { log.push('OPTIONS!'); res.writeHead(204); return res.end(); }
  if (req.url.startsWith('/log')) { res.end(JSON.stringify(log)); log = []; return; }
  if (req.method === 'GET') { const out = sim.eks(() => sim.ctx.doGet({ parameter: Object.fromEntries(new URL(req.url, 'http://x').searchParams) }).getContent()); res.end(out); return; }
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    const a = JSON.parse(body).action; const r0 = sim.stat.baca;
    const out = sim.eks(() => sim.ctx.doPost({ postData: { contents: body } }).getContent());
    log.push(a + (a === 'batch' ? '(' + JSON.parse(body).payload.calls.map(c => c.action).join(',') + ')' : '') + ' baca=' + (sim.stat.baca - r0));
    setTimeout(() => { res.setHeader('Content-Type', 'application/json'); res.end(out); }, LAT);
  });
}).listen(8099, () => console.log('server GAS tiruan di :8099, latensi ' + LAT + ' ms'));
