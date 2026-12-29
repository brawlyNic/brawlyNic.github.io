// Spielt die ganze Handlung ohne 3D durch: node werkzeug/raumstation/durchlauf.mjs [Kapitel-Id]
// Prüft, dass kein Schritt hängen bleibt und jeder Speicherpunkt weiterführt. Die Zeiten sind die eines Spielers, der jeden Weg kennt, nie sucht und nie stirbt.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { ablauf } from '../../spiele/raumstation/ablauf.js';
import { ORTE, KAPITEL, SZENEN, EINSAETZE } from '../../spiele/raumstation/geschichte.js';

const TEMPO = 3, UMWEG = 1.35, DT = .1, LEBEN = { kriecher: 4, jaeger: 14, brutmutter: 150, laeufer: 7, speier: 10, graeber: 25, koloss_befallen: 180 };   // Laufweg in m/s und Sekunden je Wesen, geschätzt
const daten = new URL('../../spiele/raumstation/daten/', import.meta.url), nur = process.argv[2];
const lies = r => { const u = [`${r}/raum.bin`, 'raum.bin'].slice(0, r === 'deck' ? 2 : 1).map(n => new URL(n, daten)).find(u => fs.existsSync(u)); if (!u) return null; const p = zlib.gunzipSync(fs.readFileSync(u)); return JSON.parse(p.subarray(4, 4 + p.readUInt32LE(0)).toString()).punkte; };
const namen = {};
for (const k of KAPITEL) { const n = namen[k.raum] ||= new Set(['ausgang', 'brut1', 'brut2', 'brut3', 'brut4']); for (const s of k.schritte) for (const o of [s.ort, s.zu, ...(s.orte || [])]) if (o) n.add(o); for (const f of [...(k.funde || []), ...(k.ereignisse || [])]) n.add(f.ort); }
/** Für Räume, die es noch nicht gibt, liegen die Orte auf einem Kreis: Station 16 m, Planet 40 m Durchmesser */
const punkte = (r, teil) => { const p = { ...(lies(r) || {}) }; p.ziele = { ...p.ziele }; [...namen[r]].forEach((n, i, a) => { if (!p[n] && !p.ziele[n] && !ORTE[r]?.[n]) { const w = i * 2.4, R = teil === 2 ? 20 : 8; p.ziele[n] = [Math.cos(w) * R, 1, Math.sin(w) * R]; } }); return p; };

const ich = { x: 0, z: 0 }; let blick = [0, 1], raum = '', p = {}, stand = null, da = [], frage = null, szenen = 0, rede = 0, aus = false, uhr = 0; const tote = [], schluesse = [];
const anzeige = new Proxy({
  funk: z => { rede += z.reduce((a, [, t]) => a + 1.5 + String(t).length * .062, 0); return Promise.resolve(); }, leer: () => rede <= 0, stille: () => { rede = 0; },
  wahl: (f, t, fn) => { frage = f && { t, fn }; }, ende: ganz => { aus = true; schluesse.push(ganz); }, verloren: g => tote.push(g), schirm() {},
}, { get: (o, n) => o[n] || (() => {}) });
const vorrat = { schuss: 24, granaten: 2 };
const welt = {
  raeume: [...new Set(KAPITEL.map(k => k.raum))], ich, get punkte() { return p; }, blick: () => blick, tuer: () => false, licht() {},
  async wechsle(r) { raum = r; p = punkte(r, KAPITEL.find(k => k.raum === r).teil); const s = Array.isArray(p.start) ? p.start : [0, 0]; ich.x = s[0]; ich.z = s[1]; },
  async szene(id) { szenen += SZENEN[id].sekunden; uhr += SZENEN[id].sekunden; return true; }, lies: () => stand, setze: d => { stand = d && JSON.parse(JSON.stringify(d)); },
  aliens: { neu: (art, o) => { if (o.zustand !== 'zieht') da.push(LEBEN[art] ?? (() => { throw Error(art); })()); }, anzahl: () => da.length, leeren: () => { da = []; } },
  vorrat: { sammeln: (s, g) => { vorrat.schuss += s; vorrat.granaten += g; return { schuss: s, granaten: g }; }, bestand: () => ({ ...vorrat, magazin: 12 }), setzen() {} },
};
const h = ablauf(welt, anzeige), warte = () => new Promise(f => setImmediate(f));
let letzter = '', seit = 0, haenger = 0, richtig = 0, verlassen = 0; const zeiten = {};
// Erst jeden Speicherpunkt einmal laden: Danach muss die Handlung laufen, und das Ziel muss erreichbar sein
for (const k of KAPITEL) for (let i = 0; i < k.schritte.length; i++) {
  stand = { kapitel: k.id, schritt: i, logs: [], funde: [], welle: 1, stelle: 1, zeit: 0, fertig: k.id === 'heim' ? EINSAETZE.slice(0, -1).map(e => e.id) : [] }; h.laden(); await warte();
  if (!h.laeuft) { console.error(`${k.id}/${i + 1} lädt nicht`); process.exit(1); }
  const erwartet = i; h.takt(DT); if (h.kap !== KAPITEL.indexOf(k) || h.schritt < erwartet) { console.error(`${k.id}/${i + 1} landet bei ${h.kap}/${h.schritt + 1}`); process.exit(1); }
  if (/nutze|folge|bringe|geh|weg|schmelze|ausgang/.test(k.schritte[i].art) && !h.ziele.length && h.schritt === i) { console.error(`${k.id}/${i + 1} hat kein Ziel`); process.exit(1); }
  await warte(); frage = null; rede = 0; szenen = uhr = 0; aus = false; tote.length = schluesse.length = 0; da = [];
}
stand = null;
if (nur) { stand = { kapitel: nur, schritt: 0, logs: [], funde: [], zeit: 0 }; h.laden(); } else h.neu();
await warte();
while (!aus) {
  if (!h.laeuft) { await warte(); if (!h.laeuft && ++haenger > 50) { console.error('steht still bei', stand?.kapitel, stand?.schritt); process.exit(1); } continue; } haenger = 0;
  const k = KAPITEL[h.kap], s = k.schritte[h.schritt], hier = `${k.id}/${h.schritt + 1}`;
  if (hier !== letzter) { letzter = hier; seit = 0; richtig = 0; drehe.fest = null; drehe.t = 0; } else if ((seit += DT) > 900) { console.error(`${hier} (${s.art}) hängt`); process.exit(1); }
  if (nur && k.id !== nur && !k.hub) break; if (nur && k.hub && nur !== 'welt') break;
  if (s.art === 'signal') h.melde(s.name);
  if (s.art === 'frei') {                              // Einsätze in der Reihenfolge der Daten. Einen davon unterwegs verlassen, er muss an derselben Stelle weitergehen
    const e = EINSAETZE.find(q => h.zustand(q) === 'offen'); if (!e) { console.error('Kein Einsatz ist offen, fertig sind', h.fertig); process.exit(1); } h.beginnen(e.id); await warte(); uhr += 240;
    if (e.id === 'mine' && !verlassen) { verlassen = 1; h.takt(DT); h.abbrechen(); await warte(); if (!h.imHub()) { console.error('Verlassen führt nicht zurück in die Eiswelt'); process.exit(1); } h.beginnen('mine'); await warte(); if (KAPITEL[h.kap].id !== 'mine') { console.error('Unterbrochener Einsatz geht nicht weiter'); process.exit(1); } }
    if (h.imHub()) { console.error(`Einsatz ${e.id} beginnt nicht`); process.exit(1); } continue;
  }
  if (frage) { const f = frage; f.fn(s.optionen.findIndex(o => richtig++ ? o.richtig : !o.richtig)); }              // erst eine falsche Antwort, dann die richtige
  if (da.length) { if ((da[0] -= DT) <= 0) da.shift(); h.nutzen = false; }
  else {
    const o = s.art === 'folge' ? null : h.ziele[0], liste = s.art === 'folge' ? h.ziele : o ? [o] : [];
    // Bei einer Reihenfolge gilt der Ort, der als Nächstes dran ist: Er steht in den Daten, die Punkte liefert dieselbe Suche wie im Spiel
    const nach = s.art === 'folge' && liste.length ? (() => { const n = s.orte[s.orte.length - liste.length]; return p[n] || p.ziele?.[n] || ORTE[raum]?.[n]; })() : liste[0];
    const ziel = s.art === 'peile' ? (p[s.ort] || p.ziele[s.ort]) : nach;
    if (ziel) {
      const dx = ziel[0] - ich.x, dz = ziel[2] - ich.z, d = Math.hypot(dx, dz);
      if (d > 1) { const w = Math.min(d, TEMPO / UMWEG * DT); ich.x += dx / d * w; ich.z += dz / d * w; } if (d > .05) blick = [dx / d, dz / d];
      h.nutzen = d < 1.6;
    }
    if (s.art === 'peile' && Math.hypot(ziel[0] - ich.x, ziel[2] - ich.z) < 1.1) { const w = (seit * .4) % (2 * Math.PI); drehe(s, w); }
  }
  rede = Math.max(0, rede - DT); h.takt(DT); uhr += DT; zeiten[k.id] = (zeiten[k.id] || 0) + DT;
  if (tote.length) { console.error(hier, 'verloren:', tote[0]); process.exit(1); }
  if (Math.random() < .02) await warte();
}
/** Langsam im Kreis drehen und stehen bleiben, sobald eine der Richtungen stimmt */
function drehe(s, w) { const n = s.richtung.find(r => !drehe[letzter + r]); if (n == null) return; const da = Math.abs(Math.atan2(Math.sin(w - n), Math.cos(w - n))) < .1; if (da || drehe.fest === n) { drehe.fest = n; blick = [Math.sin(n), Math.cos(n)]; drehe.t = (drehe.t || 0) + DT; if (drehe.t > (s.halten || 3) + .3) { drehe[letzter + n] = 1; drehe.fest = null; drehe.t = 0; } } else blick = [Math.sin(w), Math.cos(w)]; }
for (const [id, t] of Object.entries(zeiten)) console.log(`  ${KAPITEL.find(k => k.id === id).titel.padEnd(22)} ${(t / 60).toFixed(1).padStart(5)} min`);
console.log(`Durchgespielt in ${(uhr / 60).toFixed(0)} Minuten ohne Suchen und Sterben, davon ${(szenen / 60).toFixed(0)} Minuten Szenen${schluesse[0] === true ? ', Ende erreicht' : ''}`);
