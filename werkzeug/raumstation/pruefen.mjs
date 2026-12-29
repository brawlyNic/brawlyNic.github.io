// Prüft die Geschichte: node werkzeug/raumstation/pruefen.mjs
// 1. Die falsche Kaja benutzt nur Schnipsel aus echten Aufnahmen. 2. Alle Verweise stimmen. 3. Fertige Räume haben alle benannten Orte.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { SPRECHER, LOGS, SZENEN, ORTE, KAPITEL, EINSAETZE } from '../../spiele/raumstation/geschichte.js';
import { DANACH, WERKFUNK } from '../../spiele/raumstation/geschichte-welt.js';
import { ORTE as WELTORTE } from '../../spiele/raumstation/eiswelt/orte.js';

const fehler = [], glatt = s => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const archiv = Object.values(LOGS).filter(l => l.wer === 'kaja').map(l => glatt(l.text.join(' ')));
// Der falsche Falk kennt alles, was der echte gesagt hat: Logbücher, Szenen und Funk
const sammle = (o, wer, l = []) => { if (Array.isArray(o)) { if (o[0] === wer && typeof o[1] === 'string') l.push(glatt(o[1])); else o.forEach(x => sammle(x, wer, l)); } else if (o && typeof o === 'object') Object.values(o).forEach(x => sammle(x, wer, l)); return l; };
const falk = [...Object.values(LOGS).filter(l => l.wer === 'falk').map(l => glatt(l.text.join(' '))), ...sammle([SZENEN, KAPITEL], 'falk')];
const benutzt = new Set(), arten = new Set(['kriecher', 'jaeger', 'brutmutter', 'laeufer', 'speier', 'graeber', 'koloss', 'koloss_befallen']);
const zeile = (wo, [wer, text]) => {
  if (!SPRECHER[wer]) fehler.push(`${wo}: Sprecher ${wer} fehlt`);
  const quelle = { echo: archiv, falkecho: falk }[wer];
  if (quelle) for (const s of Array.isArray(text) ? text : [fehler.push(`${wo}: ${wer} braucht eine Liste`) && '']) if (!quelle.some(a => a.includes(glatt(s)))) fehler.push(`${wo}: „${s}“ steht in keiner Aufnahme (${wer})`);
  if (wer === 'eddastimme' && wo !== 's21_ende') fehler.push(`${wo}: Edda spricht nur ganz am Schluss`);
};
const log = (wo, id) => { if (!id) return; benutzt.add(id); if (!LOGS[id]) fehler.push(`${wo}: Logbuch ${id} fehlt`); };
const brut = (wo, liste) => { for (const [art, n, ort] of liste || []) if (!arten.has(art) || !(n > 0) || !ort) fehler.push(`${wo}: Begegnung ${art} ungültig`); };
const wirkung = (wo, w) => { if (!w) return; log(wo, w.log); (w.funk || []).forEach(z => zeile(wo, z)); brut(wo, w.neu); };

for (const l of Object.values(LOGS)) if (!SPRECHER[l.wer]) fehler.push(`Logbuch ${l.titel}: Sprecher fehlt`);
for (const [id, s] of Object.entries(SZENEN)) s.text.forEach(z => zeile(id, z));
const orte = {}, gespielt = new Set();
for (const k of KAPITEL) {
  const o = orte[k.raum] ||= new Set(['start']);
  for (const f of k.funde || []) { o.add(f.ort); log(k.id, f.log); }
  for (const e of k.ereignisse || []) { o.add(e.ort); wirkung(`${k.id}/Ereignis ${e.ort}`, e); (e.neu || []).forEach(n => o.add(n[2])); }
  for (const n of k.waerme || []) o.add(n);
  k.schritte.forEach((s, i) => {
    const wo = `${k.id}/${i + 1}`;
    if (s.art === 'szene') { gespielt.add(s.id); if (!SZENEN[s.id]) fehler.push(`${wo}: Szene ${s.id} fehlt`); }
    if (s.art === 'ausgang') o.add('ausgang');
    for (const n of [s.ort, s.zu, ...(s.orte || [])]) if (n) o.add(n);
    (s.zeilen || []).concat(s.falsch || []).forEach(z => zeile(wo, z));
    if (s.art === 'wahl' && s.optionen.filter(q => q.richtig).length !== 1) fehler.push(`${wo}: genau eine Antwort muss richtig sein`);
    for (const w of [s.start, s.danach, ...(s.je || []), ...(s.optionen || [])]) { wirkung(wo, w); (w?.neu || []).forEach(n => o.add(n[2])); }
    for (const w of s.wellen || []) { brut(wo, w); w.forEach(n => o.add(n[2])); }
    if (!['szene', 'funk', 'frei'].includes(s.art) && !s.ziel) fehler.push(`${wo}: Ziel fehlt`);
  });
}
// Die offene Eiswelt: Jeder Einsatz hat ein Gebäude und Kapitel, und jedes Kapitel dahinter gehört zu genau einem Einsatz
for (const [id, z] of Object.entries({ ...DANACH, ...WERKFUNK })) (z || []).forEach(q => zeile(`Funk nach ${id}`, q));
for (const e of EINSAETZE) { if (!WELTORTE[e.ort]) fehler.push(`Einsatz ${e.id}: Ort ${e.ort} fehlt`); for (const n of e.kapitel) if (!KAPITEL.some(k => k.id === n)) fehler.push(`Einsatz ${e.id}: Kapitel ${n} fehlt`); for (const b of e.braucht || []) if (!EINSAETZE.some(q => q.id === b)) fehler.push(`Einsatz ${e.id}: ${b} fehlt`); }
for (const k of KAPITEL.slice(KAPITEL.findIndex(k => k.hub) + 1)) if (EINSAETZE.filter(e => e.kapitel.includes(k.id)).length !== 1) fehler.push(`Kapitel ${k.id} gehört nicht zu genau einem Einsatz`);
for (const id of Object.keys(LOGS)) if (!benutzt.has(id)) fehler.push(`Logbuch ${id} wird nie gefunden`);
for (const id of Object.keys(SZENEN)) if (!gespielt.has(id)) fehler.push(`Szene ${id} wird nie gespielt`);

const daten = new URL('../../spiele/raumstation/daten/', import.meta.url);
const datei = r => [`${r}/raum.bin`, `${r}.bin`, ...(r === 'deck' ? ['raum.bin'] : [])].map(n => new URL(n, daten)).find(u => fs.existsSync(u));
for (const [r, o] of Object.entries(orte)) {
  if (r === 'welt') continue; const u = datei(r); if (!u) { console.log(`${r}: noch kein Raum`); continue; }
  const p = zlib.gunzipSync(fs.readFileSync(u)), k = JSON.parse(p.subarray(4, 4 + p.readUInt32LE(0)).toString());
  const fehlt = [...o].filter(n => !k.punkte[n] && !k.punkte.ziele?.[n] && !ORTE[r]?.[n]); console.log(`${r}: ${fehlt.length ? 'es fehlen ' + fehlt.join(', ') : 'alle Orte da'}`);
}
// Geschätzte Spielzeit. Annahmen in Sekunden, bis echte Messungen da sind: Weg samt Suchen je Ziel, Kampf je Wesen, Lesezeit wie im Spiel,
// dazu ein Fünftel der Kampfzeit für verlorene Kämpfe.
const WEGE = { 1: 26, 2: 36 }, KAMPF = { kriecher: 6, jaeger: 25, brutmutter: 240, laeufer: 14, speier: 22, graeber: 45, koloss: 0, koloss_befallen: 300 }, lesen = z => z.reduce((a, [, t]) => a + 1.5 + String(t).length * .062, 0);
const dauer = k => {
  if (k.hub) return 45;                          // Wege zwischen den zehn Orten, vieles davon mit Motorrad oder Jeep
  const WEG = k.raum in { mine: 1, kraftwerk: 1, sternwarte: 1, werkstatt: 1, depot: 1, bunker: 1 } ? 26 : WEGE[k.teil]; let t = k.id === 'probelauf' ? 360 : 40, kampf = 0;            // 40 s zum Umsehen, das Training rechnet mit 6 Minuten
  const da = l => (l || []).reduce((a, [art, n]) => a + KAMPF[art] * n, 0);
  const w = x => { if (!x) return; if (x.log && !x.stumm) t += lesen(LOGS[x.log].text.map(z => ['', z])); if (x.funk) t += lesen(x.funk) * .5; kampf += da(x.neu); };   // Funk läuft halb nebenbei
  for (const f of k.funde || []) { t += WEG * .6; w(f); }
  for (const s of k.schritte) {
    if (s.art === 'szene') t += SZENEN[s.id].sekunden;
    if (s.zeilen) t += lesen(s.zeilen) * .5;
    t += (s.orte?.length || (/geh|ausgang/.test(s.art) ? 1 : 0)) * (WEG + (s.halten || 0)) * (s.art === 'bringe' ? 2 : s.art === 'folge' ? 1.4 : 1);
    if (s.art === 'peile') t += WEG + s.richtung.length * 22;
    if (s.art === 'schmelze') t += WEG + (s.halten || 6);
    if (s.art === 'wahl') { t += 20; w(s.optionen.find(q => q.richtig)); }
    const wellen = (s.wellen || []).reduce((a, x) => a + da(x), 0);
    if (s.art === 'halte') t += Math.max(s.sekunden, wellen); else kampf += wellen;
    [s.start, s.danach, ...(s.je || [])].forEach(w);
  }
  return (t + kampf * 1.2) / 60;
};
let gesamt = 0; const teile = {};
for (const k of KAPITEL) { const m = dauer(k); gesamt += m; teile[k.teil] = (teile[k.teil] || 0) + m; console.log(`  ${k.titel.padEnd(20)} ${m.toFixed(0).padStart(3)} min`); }
const woerter = Object.values(LOGS).flatMap(l => l.text).join(' ').split(/\s+/).length;
for (const n in teile) console.log(`  Teil ${n}: ${teile[n].toFixed(0)} min`);
console.log(`${KAPITEL.length} Kapitel, etwa ${gesamt.toFixed(0)} Minuten geschätzt, ${Object.keys(LOGS).length} Logbücher (${woerter} Wörter), Szenen ${Object.values(SZENEN).reduce((a, s) => a + s.sekunden, 0)} s`);
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
console.log('Geschichte in Ordnung');
