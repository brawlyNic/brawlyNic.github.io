// Spielt die Handlung ohne Bild im Zeitraffer durch und meldet Hänger, Fehler und Spielzeit.
//   node werkzeug/raumstation/durchspielen.mjs [Kapitel-id ...] [--sek 1500] [--unsterblich] [--treffer 0.6] [--ab Schrittnummer] [--kette 5]
//   --kette 5 spielt von jedem Kapitel aus fünf am Stück, also auch die Übergänge zwischen den Räumen
// Ohne Kapitel: alle, jedes für sich. Der Spieler läuft mit der Tastatur zu den Zielmarken, hält E und schießt auf das nächste sichtbare Wesen.
// Er sucht nicht, liest nicht und verläuft sich nie: die gemessene Zeit ist die untere Grenze, ein Mensch braucht länger.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), arg = process.argv.slice(2);
const wert = (n, s) => { const i = arg.indexOf('--' + n); return i < 0 ? s : +arg.splice(i, 2)[1]; }, schalter = n => { const i = arg.indexOf('--' + n); return i >= 0 && !!arg.splice(i, 1); };
const SEK = wert('sek', 1500), TREFFER = wert('treffer', .6), AB = wert('ab', 0), KETTE = wert('kette', 1), UNSTERBLICH = schalter('unsterblich'), BILDER = process.env.BILDER || '';
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const server = http.createServer((q, a) => { const f = path.join(WURZEL, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(WURZEL)) return a.writeHead(403).end(); fs.readFile(f, (e, d) => e ? a.writeHead(404).end() : a.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream', 'content-length': d.length }).end(d)); });
await new Promise(f => server.listen(0, '127.0.0.1', f));
const { KAPITEL } = await import('../../spiele/raumstation/geschichte.js');
const liste = arg.length ? arg : KAPITEL.map(k => k.id), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
let schlecht = 0; const offen = [...liste];
async function kapitel(id) {
  const nr = KAPITEL.findIndex(k => k.id === id); if (nr < 0) { console.error('Kapitel fehlt:', id); schlecht++; return; }
  const seite = await browser.newPage({ viewport: { width: 640, height: 360 } }), log = new Set();
  seite.on('pageerror', f => log.add('Fehler: ' + f.message)); seite.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader/i.test(m.text())) log.add(m.type() + ': ' + m.text().slice(0, 300)); });
  seite.on('response', a => { if (a.status() >= 400) log.add('fehlt: ' + a.url()); });
  await seite.goto(`http://127.0.0.1:${server.address().port}/spiele/raumstation/index.html?version=laptop&raum=${KAPITEL[nr].raum}#standbild`);
  await seite.waitForFunction(() => window.erebos?.handlung && !document.getElementById('los').disabled, null, { timeout: 180000 });
  if (process.env.LOG) await seite.evaluate(() => { window.LOG = 1; });
  const r = await seite.evaluate(spielen, { nr, SEK, TREFFER, UNSTERBLICH, AB, KETTE, letztes: KAPITEL.length - 1 });
  if (!r.fertig) schlecht++;
  console.log(`${r.fertig ? 'ok  ' : 'FEHL'} ${id.padEnd(12)} ${(r.zeit / 60).toFixed(1).padStart(5)} min  Tode ${r.tode}  Schüsse ${r.schuesse}  Treffer ${r.treffer}  Szenen ${r.film} s  ${r.fertig ? '' : 'hängt bei ' + r.wo}`);
  for (const s of r.schritte) console.log('       ' + s);
  for (const l of log) { console.log('     ! ' + l); }
  if (BILDER) { await seite.evaluate(() => erebos.zeichne()); await seite.screenshot({ path: `${BILDER}/${id}.jpg`, type: 'jpeg' }); }
  await seite.close();
}
await Promise.all([1, 2, 3].map(async () => { while (offen.length) { const id = offen.shift(); try { await kapitel(id); } catch (f) { schlecht++; console.log('FEHL', id, f.message.slice(0, 300)); } } }));
await browser.close(); server.close(); process.exit(schlecht ? 1 : 0);

/** Läuft im Browser */
async function spielen({ nr, SEK, TREFFER, UNSTERBLICH, AB, KETTE, letztes }) {
  const e = window.erebos, h = e.handlung, ich = e.ich, schlaf = ms => new Promise(f => setTimeout(f, ms)), DT = 1 / 30, $ = id => document.getElementById(id);
  const taste = (c, an) => dispatchEvent(new KeyboardEvent(an ? 'keydown' : 'keyup', { code: c })), gedrueckt = {}, halte = (c, an) => { if (!!gedrueckt[c] !== an) { gedrueckt[c] = an; taste(c, an); } };
  HTMLCanvasElement.prototype.requestPointerLock = () => {};
  const orig = h.neu; h.neu = () => orig(nr); h.laden = h.laden; e.merker.setze('handlung', null); $('los').click(); for (let i = 0; i < 100 && !e.merker.lies('handlung')?.kapitel; i++) await schlaf(50); h.neu = orig;
  if (AB) { e.merker.setze('handlung', { ...e.merker.lies('handlung'), schritt: AB }); h.laden(); }
  const erg = { fertig: false, zeit: 0, tode: 0, schuesse: 0, treffer: 0, film: 0, schritte: [], wo: '' };
  // ---------- Wege: Raster aus den Kollisionskästen ----------
  const Z = .15; let netz = null, netzUhr = 0;
  function raster(eng = .094) {
    const [x0, x1, z0, z1] = e.raum.grenzen, b = Math.ceil((x1 - x0) / Z) + 1, t = Math.ceil((z1 - z0) / Z) + 1, zu = new Uint8Array(b * t);
    const auto = Object.entries(e.raum.kasten).filter(([n]) => /tuer/.test(n)).map(([, k]) => k);       // Türen, die beim Näherkommen aufgehen
    for (const kasten of e.raum.kollision) {
      const [cx, cz, hx, hz, w, , an] = kasten; if (an === false || auto.includes(kasten)) continue; const c = Math.cos(w), s = Math.sin(w), r = Math.hypot(hx, hz) + .4;
      for (let j = Math.max(0, Math.floor((cz - r - z0) / Z)); j <= Math.min(t - 1, (cz + r - z0) / Z); j++) for (let i = Math.max(0, Math.floor((cx - r - x0) / Z)); i <= Math.min(b - 1, (cx + r - x0) / Z); i++) {
        const dx = x0 + i * Z - cx, dz = z0 + j * Z - cz, lx = Math.max(0, Math.abs(dx * c - dz * s) - hx), lz = Math.max(0, Math.abs(dx * s + dz * c) - hz); if (lx * lx + lz * lz < eng) zu[j * b + i] = 1;
      }
    }
    return { x0, z0, b, t, zu };
  }
  function weg(zx, zz, nah) {
    // Steht der Spieler in einer engen Ecke, gilt der Abstand, den die Steuerung gerade noch zulässt
    const w = suche(netz, zx, zz, nah); return w && w.rest < 1.85 ? w : suche(raster(.077), zx, zz, nah) || w;
  }
  function suche({ x0, z0, b, t, zu }, zx, zz, nah) {
    let s = -1, best = 9; const si = Math.round((ich.x - x0) / Z), sj = Math.round((ich.z - z0) / Z);
    for (let j = sj - 4; j <= sj + 4; j++) for (let i = si - 4; i <= si + 4; i++) if (i >= 0 && j >= 0 && i < b && j < t && !zu[j * b + i]) { const d = Math.hypot(i - si, j - sj); if (d < best) { best = d; s = j * b + i; } }
    if (s < 0) return null;
    const her = new Int32Array(b * t).fill(-1), q = [s]; her[s] = s; let z = -1, zd = 1e9;
    for (let n = 0; n < q.length; n++) { const c = q[n], i = c % b, j = (c - i) / b, d = Math.hypot(x0 + i * Z - zx, z0 + j * Z - zz); if (d < zd - .001) { zd = d; z = c; } if (d < nah) break; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, o = j + dj, k = o * b + a; if (a >= 0 && o >= 0 && a < b && o < t && !zu[k] && her[k] < 0) { her[k] = c; q.push(k); } } }
    const l = []; for (let c = z; c !== s; c = her[c]) l.push([x0 + c % b * Z, z0 + Math.floor(c / b) * Z]); return { punkte: l.reverse(), rest: zd };
  }
  const { KAPITEL, SZENEN, ORTE } = await import('./geschichte.js'), LEHRE = Object.keys((await import('./training.js')).UEBUNGEN);
  const schrittVon = s => KAPITEL.find(k => k.id === s?.kapitel)?.schritte[s.schritt];
  const folge = s => { const q = schrittVon(s); return q?.art === 'folge' && q.orte; };          // Rätsel mit fester Reihenfolge
  const ort = n => { const p = e.raum.punkte[n] || e.raum.punkte.ziele?.[n] || ORTE[e.raum.name]?.[n]; return p && (p.length === 2 ? [p[0], 1.2, p[1]] : p); };
  // ---------- Kampf ----------
  let abdruecken = .6, gegner = null, ausweich = 0, pfad = null, pfadUhr = 0, schluessel = '', schluesselZeit = 0, letzterOrt = [0, 0], festUhr = 0, seite = 1;
  const v = e.kamera.position.clone(), kopf = v.clone(), rad = v.clone();
  function schauen(x, y, z) { const k = e.kamera.position, dx = x - k.x, dy = y - k.y, dz = z - k.z; ich.drehung = Math.atan2(-dx, -dz); ich.neigung = Math.max(-1.4, Math.min(1.4, Math.atan2(dy, Math.hypot(dx, dz)))); }
  function sicht(w) { v.copy(w.ort); v.y += (w.anDecke ? -.3 : (w.W?.hoch || .6) * .8); kopf.copy(e.kamera.position); return v.distanceTo(kopf) < (e.raum.draussen ? 24 : 16) && e.welt.frei(kopf, v); }
  const wo = () => { const s = e.merker.lies('handlung') || {}; return `${s.kapitel}/${s.schritt + 1} „${document.querySelector('#h-ziel')?.firstChild?.textContent || ''}“`; };
  let letzter = '', schrittZeit = 0, film = '', fern = 0, peilUhr = 0, flucht = null, fluchtUhr = 0, tasten = 0;
  // Wer mitten im Spiel anfängt, hat die Waffen der Kapitel davor dabei
  const vorher = KAPITEL.slice(0, nr).flatMap(k => k.schritte).map(q => q.danach?.gib?.waffe).filter(Boolean); if (vorher.length) e.waffen.sammeln(0, 2, { bolzen: 10, gas: 100, zellen: 3 }); for (const w of vorher) e.waffen.sammeln(0, 0, { waffe: w });
  /** Beste Waffe für den Abstand, für die noch etwas da ist */
  function waehlen(b, d) { const da = k => b[k] && b[k + 'Magazin'] + b[k + 'Vorrat'] > 0; return da('bolzen') && d > 4 ? 'bolzen' : da('brenner') && d < 5.5 ? 'brenner' : b.magazin + b.schuss > 0 ? 'pistole' : da('bolzen') ? 'bolzen' : da('schall') && d < 9 ? 'schall' : null; }
  /** Training: gibt das nächste Ziel zum Hinlaufen zurück oder erledigt die Übung im Stehen (true) */
  let uebung = '', uSchritt = 0, uUhr = 0;
  function lernen() {
    const n = LEHRE[e.merker.lies('training') || 0], p = e.raum.punkte; if (n !== uebung) { if (uebung) erg.schritte.push(`Übung ${uebung} bis ${erg.zeit.toFixed(0)} s`); uebung = n; uSchritt = uUhr = 0; } uUhr += DT;
    const lauf = { laufen: [[-3.6, 7.6], [-3.6, 1.6], [3.6, 1.6]], rennen: [[3.6, 7.6], [-3.6, 7.6], [-3.6, 1.6], [3.6, 1.6]] }[n];
    if (lauf) { const [x, z] = lauf[uSchritt % lauf.length]; if (Math.hypot(ich.x - x, ich.z - z) < .6) uSchritt++; return [x, 1, z]; }
    if (n === 'terminal' || n === 'granaten') return p[n]; if (n === 'pistole') return p.waffe; if (n === 'schleuse') return p.ausgang;
    if (n === 'umschauen') { const [x, y, z] = [[-4.9, 3.3, 5.2], [4.7, 2.5, 3.2], [0, 4.0, 6.1]][Math.floor(uUhr) % 3]; schauen(x, y, z); return true; }
    const platz = n === 'werfen' ? [2.6, 1, -.3] : p.schiessstand; if (Math.hypot(ich.x - platz[0], ich.z - platz[2]) > .7) return [platz[0], 1, platz[2]];
    if (n === 'nachladen') { e.waffen.nachladen(); return true; }
    if (n === 'werfen') { schauen(p.wurfziel[0], 1.2, p.wurfziel[2]); if (uUhr % 5 < DT) e.waffen.halten(); else if (uUhr % 5 > 1 && uUhr % 5 < 1 + DT) e.waffen.loslassen(); return true; }
    const ziel = [...e.waffen.ziele].find(o => o.steht); if (ziel) { e.waffen.zielen(n === 'zielen'); schauen(ziel.mitte.x, ziel.mitte.y, ziel.mitte.z); e.kamera.rotation.y = ich.drehung; e.kamera.rotation.x = ich.neigung; e.kamera.updateMatrixWorld(); if ((uUhr % 1) < DT) { if (window.LOG) { rad.copy(ziel.mitte).sub(e.kamera.position); const l = rad.length(), w = e.welt.strahl(e.kamera.position, rad.normalize(), 30); erg.schritte.push(`Schuss auf ${ziel.x}/${ziel.z} Weite ${l.toFixed(1)} Wand ${w?.abstand.toFixed(1)}`); } if (e.waffen.bestand().magazin) e.waffen.schiessen(); else e.waffen.nachladen(); } } return true;
  }
  let zug = 0; const b0 = () => e.waffen?.bestand();
  let kapitelZahl = 0; while (erg.zeit < SEK * KETTE) {
    for (let n = 0; n < 45; n++) {
      const los = [$('h-schluss')].find(s => s && !s.hidden);
      if (los) { const t = los.querySelector('h2').textContent; if (/Verloren/.test(t)) { erg.tode++; erg.schritte.push('Tod: ' + (los.querySelector('p')?.textContent || '').slice(0, 90) + ' ' + wo() + ' ' + erg.zeit.toFixed(0) + ' s'); if (erg.tode > 25) { erg.wo = 'zu viele Tode, ' + wo(); return erg; } los.querySelector('button').click(); pfad = null; gegner = null; break; } erg.fertig = /verglüht|Fortsetzung|still auf Nyx/.test(t); erg.wo = t; return erg; }
      if (ich.gesperrt) { ['KeyW', 'KeyE', 'ShiftLeft', 'KeyS', 'KeyA', 'KeyD'].forEach(c => halte(c, false)); e.takt(DT); erg.zeit += DT; await schlaf(12); netz = null; continue; }
      if (UNSTERBLICH && e.leben) e.leben.unverwundbar = true;
      const s = e.merker.lies('handlung'), jetzt = s ? s.kapitel + '/' + s.schritt : '';
      if (window.LOG && gegner?.kernLeben && n === 0) erg.schritte.push(`${erg.zeit.toFixed(0)} d${gegner.ort.distanceTo(e.kamera.position).toFixed(1)} ${gegner.plan} kl${gegner.klappeIst?.toFixed(1)} kern${gegner.kernLeben.map(x=>x|0)} l${gegner.leben|0} ${b0().aktiv} ${b0().magazin}/${b0().schuss} ${erg.schuesse}`);
      if (jetzt !== letzter && s) { if (letzter) erg.schritte.push(`${letzter} ${(erg.zeit - schrittZeit).toFixed(0)} s`); if (letzter && s.kapitel !== letzter.split('/')[0]) { if (++kapitelZahl >= KETTE) { erg.fertig = true; return erg; } netz = pfad = gegner = null; } letzter = jetzt; schrittZeit = erg.zeit; halte('KeyE', false); }
      if (erg.zeit - schrittZeit > 600) { erg.wo = wo() + ` bei ${ich.x.toFixed(1)}/${ich.z.toFixed(1)}, Aliens ${e.aliens?.wesen.map(w => `${w.art} ${w.zustand} ${w.ort.x.toFixed(1)}/${w.ort.y.toFixed(1)}/${w.ort.z.toFixed(1)}`).join(', ')}, Ziel ${JSON.stringify(h.ziele)}, Weg ${pfad ? pfad.rest.toFixed(2) + ' m Rest' : '-'}, Vorrat ${JSON.stringify(b0())}`; return erg; }
      const q0 = schrittVon(s), frage = document.getElementById('h-wahl');
      if (!e.kameraFuehrung && q0?.art === 'szene' && !h.laeuft) { e.takt(DT); await schlaf(15); continue; }        // der Film lädt noch
      if (frage && !frage.hidden && q0?.art === 'wahl') { const i = q0.optionen.findIndex(o => o.richtig); for (const an of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(an, { code: 'Digit' + (i + 1), bubbles: true, cancelable: true })); erg.zeit += 8; e.takt(DT); continue; }
      if (!e.kameraFuehrung && (!h.laeuft || (e.aliens?.anzahl() || 0) > (e.aliens?.wesen.length || 0))) { e.takt(DT); await schlaf(15); continue; }        // Raum oder Wesen laden noch
      if (e.kameraFuehrung) {            // Filme werden übersprungen, gezählt wird ihre Länge aus geschichte.js
        halte('KeyW', false); halte('KeyE', false); const f = schrittVon(s); if (f?.art === 'szene' && f.id !== film) { film = f.id; erg.zeit += SZENEN[f.id].sekunden; erg.film += SZENEN[f.id].sekunden; }
        if (n % 15 === 0) dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })); e.takt(DT); await schlaf(4); continue;
      }
      if (--netzUhr < 0 || !netz) { netz = raster(); netzUhr = 30; }
      // Gegner wählen
      if (n % 6 === 0) { gegner = null; let d = 99; for (const w of e.aliens?.wesen || []) { const a = w.ort.distanceTo(e.kamera.position); if (a < d && sicht(w)) { d = a; gegner = w; } } }
      const b = e.waffen?.bestand();
      // Der Koloss ist nur verwundbar, wenn nach seinem Sturm die Klappen offen stehen. Bis dahin hält man Abstand
      const offen = gegner?.klappeIst >= .5, kern = !offen ? gegner?.kernLeben?.findIndex(k => k > 0) : [0, 1, 2].find(i => { if (gegner.kernLeben[i] <= 0) return false; gegner.knochenOrt('kern' + i, v); rad.copy(v).sub(e.kamera.position).normalize(); return gegner.strahl(e.kamera.position, rad, 40)?.zone === 'kern'; });
      const zuKlappe = gegner?.klappeIst != null && kern === undefined && gegner;           // die Kerne sieht man nur von der Seite und von hinten
      if (!zuKlappe) flucht = null; else if (offen) { const a = gegner.drehung, x = gegner.ort.x - Math.sin(a) * 6, y = gegner.ort.z - Math.cos(a) * 6; if (!flucht || Math.hypot(flucht[0] - x, flucht[2] - y) > 1) { flucht = [x, 1, y]; pfad = null; } } else if (!flucht || (fluchtUhr -= DT) < 0 || Math.hypot(flucht[0] - ich.x, flucht[2] - ich.z) < 1.2) {
        fluchtUhr = 5; pfad = null; let best = -1e9; for (let i = 0; i < 60; i++) { const k = Math.floor(Math.random() * netz.zu.length); if (netz.zu[k]) continue; const x = netz.x0 + k % netz.b * Z, y = netz.z0 + Math.floor(k / netz.b) * Z, d = Math.hypot(x - gegner.ort.x, y - gegner.ort.z), w = -Math.abs(d - 13) - Math.hypot(x - ich.x, y - ich.z) * .5; if (w > best && weg(x, y, .5)?.rest < .5) { best = w; flucht = [x, 1, y]; } }
      }
      const womit = !zuKlappe && gegner && !gegner.tot && b?.pistole && waehlen(b, gegner.ort.distanceTo(e.kamera.position));
      if (zug && q0?.art !== 'schmelze' && (!womit || womit === 'pistole' || (zug -= DT) <= 0)) { zug = 0; e.waffen.abzug(false); }
      if (womit && b.aktiv !== womit) e.waffen.wechseln(womit);
      if (womit) {
        halte('KeyE', false); halte('KeyW', false); const d = gegner.ort.distanceTo(e.kamera.position);
        halte('KeyS', d < 4); halte('KeyA', d < 9 && seite > 0); halte('KeyD', d < 9 && seite < 0); if (Math.random() < .01) seite = -seite;
        v.copy(gegner.ort); v.y += gegner.anDecke ? -.3 : (gegner.W?.hoch || .6) * .6; if (gegner.kernLeben && gegner.knochenOrt) { if (kern >= 0) gegner.knochenOrt('kern' + kern, v); const best = v.distanceTo(e.kamera.position); if (womit === 'bolzen') v.y += 2.5 * (best / 62) ** 2; }
        schauen(v.x, v.y, v.z);
        if (b.aktiv !== womit) { /* wechselt noch */ }
        else if (womit !== 'pistole') { if (!zug && (abdruecken -= DT) < 0) { abdruecken = .3 + Math.random() * .3; if (womit === 'bolzen' && Math.random() > TREFFER) ich.drehung += .12; e.kamera.rotation.y = ich.drehung; e.kamera.rotation.x = ich.neigung; e.kamera.updateMatrixWorld(); if (b[womit + 'Magazin'] <= 0) e.waffen.nachladen(); else { zug = womit === 'bolzen' ? DT : womit === 'schall' ? 1.2 : .8; erg.schuesse++; e.waffen.abzug(true); } } }
        else if ((abdruecken -= DT) < 0) { abdruecken = .32 + Math.random() * .25; const daneben = Math.random() > TREFFER; if (daneben) { ich.drehung += (Math.random() < .5 ? -1 : 1) * .12; } e.kamera.rotation.y = ich.drehung; e.kamera.rotation.x = ich.neigung; e.kamera.updateMatrixWorld(); const m = b.magazin; e.waffen.schiessen(); if (e.waffen.bestand().magazin < m) { erg.schuesse++; if (!daneben) erg.treffer++; } }
      } else {
        halte('KeyS', false); halte('KeyA', false); halte('KeyD', false); abdruecken = .6; if (b?.aktiv === 'pistole' ? b.magazin < 5 && b.schuss : b && b[b.aktiv + 'Magazin'] <= 0 && b[b.aktiv + 'Vorrat']) e.waffen.nachladen();
        let z = h.ziele, ziel = null; const lehre = q0?.art === 'signal' && q0.name === 'training' ? lernen() : null; if (lehre?.length) z = [lehre]; if (folge(s) && z.length > 1) { const o = ort(folge(s)[folge(s).length - z.length]); if (o) z = [o]; } if (z?.length) { let d = 1e9; for (const q of z) { const a = Math.hypot(q[0] - ich.x, q[2] - ich.z) + (JSON.stringify(q) === schluessel ? -1.5 : 0); if (a < d) { d = a; ziel = q; } } }
        const kampf = !z?.length; if (lehre === true) { halte('KeyW', false); halte('KeyE', false); e.takt(DT); erg.zeit += DT; continue; } if (kampf && e.aliens?.wesen.length) { const w = e.aliens.wesen.reduce((a, c) => a.ort.distanceTo(e.kamera.position) < c.ort.distanceTo(e.kamera.position) ? a : c); ziel = [w.ort.x, 1, w.ort.z]; } if (flucht) ziel = flucht;
        halte('ShiftLeft', !!flucht || uebung === 'rennen');
        if (q0?.art === 'peile' && ziel && Math.hypot(ziel[0] - ich.x, ziel[2] - ich.z) < 1.8) {
          // Richtungen reihum halten: gezählt wird immer nur die, die gerade dran ist
          halte('KeyW', false); peilUhr += DT; const r = q0.richtung[Math.floor(peilUhr / ((q0.halten || 3) + 1.5)) % q0.richtung.length]; ich.drehung = Math.atan2(-Math.sin(r), -Math.cos(r)); ich.neigung = 0;
        } else if (q0?.art === 'schmelze' && ziel && b?.brenner && Math.hypot(ziel[0] - ich.x, ziel[2] - ich.z) < 4) {
          halte('KeyW', false); const l = e.raum.punkte.loch || ziel; schauen(l[0], l[1], l[2]); if (b.aktiv !== 'brenner') e.waffen.wechseln('brenner'); else if (b.brennerMagazin <= 0) { zug = 0; e.waffen.abzug(false); e.waffen.nachladen(); } else if (!zug) { zug = 1; e.waffen.abzug(true); }
        } else if (ziel) {
          schluessel = JSON.stringify(ziel); const d = Math.hypot(ziel[0] - ich.x, ziel[2] - ich.z), da = !$('benutzen').hidden;
          const tuer = schrittVon(s)?.art === 'ausgang' && Object.values(e.raum.tueren).find(t => !t.zu && t.ziel && Math.hypot(t.ort[0] - ich.x, t.ort[2] - ich.z) < 1.8);
          if (tuer && !da) { const r = e.raum.kopf.tueren[tuer.name].raus; ich.drehung = Math.atan2(-(tuer.ort[0] + r[0] * 2 - ich.x), -(tuer.ort[2] + r[1] * 2 - ich.z)); halte('KeyE', false); halte('KeyW', true); }
          else if (da && (d < 1.8 || e.aktion?.laeuft && d < 4) && !kampf) { halte('KeyW', false); if (d > .3) schauen(ziel[0], ziel[1], ziel[2]); halte('KeyE', true); }
          else {
            halte('KeyE', false); if (--pfadUhr < 0 || !pfad) { pfad = weg(ziel[0], ziel[2], .5); pfadUhr = 20; fern = pfad && !kampf && pfad.rest > 1.85 ? fern + 1 : 0; if (fern === 8) erg.schritte.push(`? Ziel ${schluessel} in ${e.raum.name} nur bis ${pfad.rest.toFixed(2)} m erreichbar`); }
            // In einer Ecke gefangen, die für das Raster zu eng ist: wie ein Mensch herumtasten, bis man draußen ist
            if (fern >= 8 && (tasten > 0 || fern % 8 === 0)) { if (tasten <= 0) tasten = 4; tasten -= DT; if (Math.random() < .05) ich.drehung = Math.random() * 6.283; halte('KeyW', true); e.takt(DT); erg.zeit += DT; pfad = tasten > 0 ? pfad : null; continue; }
            while (pfad?.punkte.length && Math.hypot(pfad.punkte[0][0] - ich.x, pfad.punkte[0][1] - ich.z) < .22) pfad.punkte.shift(); const q = pfad?.punkte[Math.min(1, pfad.punkte.length - 1)] || [ziel[0], ziel[2]];
            if (pfad?.punkte.length || d > .4) { ich.drehung = Math.atan2(-(q[0] - ich.x), -(q[1] - ich.z)); ich.neigung = 0; halte('KeyW', true); } else { schauen(ziel[0], ziel[1], ziel[2]); halte('KeyW', d > .5); }
            festUhr += DT; if (festUhr > 3) { if (Math.hypot(ich.x - letzterOrt[0], ich.z - letzterOrt[1]) < .15) { ich.drehung += 2; pfad = null; } letzterOrt = [ich.x, ich.z]; festUhr = 0; }
          }
        } else { halte('KeyW', false); halte('KeyE', false); }
      }
      e.takt(DT); erg.zeit += DT;
    }
    await schlaf(0);
  }
  erg.wo = 'Zeit um, ' + wo(); return erg;
}
