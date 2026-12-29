// Holt das Schiff aus spiele/raumstation/film/lumen.js als lumen.npz für das Wrack (lumenwrack.py): node lumenmodell.mjs
// node lumenmodell.mjs faehre holt genauso die Fähre aus film/faehre.js als faehre.npz (mit offener Tür, für raeume/hafen.py und aussen_hafen.py).
// Nach jeder Änderung an lumen.js neu laufen lassen, danach ./bauen.sh absturz. Braucht Node mit playwright und Python mit numpy (Pfad in PY).
import { createRequire } from 'module';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { writeFileSync, mkdtempSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import { tmpdir } from 'os';
import { dirname, join, normalize } from 'path';
import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'), hier = dirname(fileURLToPath(import.meta.url)), wurzel = join(hier, '../..'), was = process.argv[2] === 'faehre' ? 'faehre' : 'lumen';
const s = createServer(async (q, a) => { try { const p = normalize(decodeURIComponent(q.url.split('?')[0])); const d = p === '/' ? '<!doctype html>' : await readFile(join(wurzel, p)); a.setHeader('content-type', p === '/' ? 'text/html' : 'text/javascript'); a.end(d); } catch { a.statusCode = 404; a.end(); } }).listen(0, '127.0.0.1');
await new Promise(f => s.once('listening', f));
const b = await chromium.launch(), z = mkdtempSync(join(tmpdir(), 'lumen-'));
try {
  const p = await b.newPage(); await p.goto(`http://127.0.0.1:${s.address().port}/`);
  const daten = await p.evaluate(async was => { const m = await import('/spiele/raumstation/film/draussen.js'), g = (was === 'faehre' ? (await import('/spiele/raumstation/film/faehre.js')).faehre(m.huellenstoff(), { grob: true, offen: true }) : m.lumen(m.huellenstoff(), { grob: true })).geometry.attributes; return Object.fromEntries(['position', 'normal', 'farbe', 'eig'].map(k => { const u = new Uint8Array(g[k].array.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return [k, [btoa(t), g[k].itemSize]]; })); }, was);
  for (const k in daten) writeFileSync(join(z, k), Buffer.from(daten[k][0], 'base64'));
  console.log(execFileSync(process.env.PY || 'python3', ['-c', 'import sys, numpy as n; z, o, *f = sys.argv[1:]; d = {k: n.fromfile(f"{z}/{k}", "f4").reshape(-1, int(b)) for k, b in (x.split(":") for x in f)}; n.savez_compressed(o, **d); print(len(d["position"]) // 3, "Dreiecke")', z, join(hier, was + '.npz'), ...Object.keys(daten).map(k => `${k}:${daten[k][1]}`)]).toString().trim());
} finally { await b.close(); s.close(); rmSync(z, { recursive: true }); }
