// Vorschaubilder der Räume für Kapitelwahl und Ladebild: node werkzeug/raumstation/kapitelbilder.mjs [Raum …]
// Ohne Angabe nur Räume, die noch keines haben. Braucht Playwright (NODE_PATH=$(npm root -g)). Blick wie am Startplatz des Raums.
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const wurzel = fileURLToPath(new URL('../..', import.meta.url)), ziel = path.join(wurzel, 'spiele/raumstation/daten/menue');
const { RAEUME } = await import('../../spiele/raumstation/raeume/karte.js');
const wahl = process.argv.slice(2), liste = wahl.length ? wahl : RAEUME.filter(r => !fs.existsSync(path.join(ziel, r + '.webp'))); if (!liste.length) { console.log('Alle Räume haben ein Bild'); process.exit(); }
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((q, a) => { const f = path.join(wurzel, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(wurzel) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404).end(); return; } a.writeHead(200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(a); }).listen(0, '127.0.0.1');
await new Promise(f => server.once('listening', f)); fs.mkdirSync(ziel, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const r of liste) {
    const s = await b.newPage({ viewport: { width: 960, height: 540 } }); await s.goto(`http://127.0.0.1:${server.address().port}/spiele/raumstation/index.html?raum=${r}#standbild`);
    await s.waitForFunction(() => window.erebos?.handlung, null, { timeout: 120000 });
    const bild = await s.evaluate(async () => { const e = window.erebos, R = e.raum;
      // Offene Welt: Blick auf Nyx-1 in der Dämmerung statt auf den leeren Schnee am Startplatz
      if (R.name === 'welt') { const h = R.haus.alle.find(q => q.id === 'nyx1'), w = h.w + .3, x = h.x + Math.sin(w) * 46, z = h.z + Math.cos(w) * 46; await R.haus.sofort(x, z); R.vorort?.(x, z); Object.assign(e.ich, { x, z, drehung: h.dreh * Math.PI / 180 + .3, neigung: .12, hoehe: R.boden(x, z) }); R.uhr = ((.8 - x / 12288) % 1 + 1) % 1; await new Promise(f => setTimeout(f, 300)); }
      if (e.waffen) e.waffen.versteckt = true; for (let i = 0; i < 20; i++) e.takt(.05); e.zeichne(); return document.getElementById('c').toDataURL('image/webp', .75); });
    fs.writeFileSync(path.join(ziel, r + '.webp'), Buffer.from(bild.split(',')[1], 'base64')); console.log(r); await s.close();
  }
} finally { await b.close(); server.close(); }
