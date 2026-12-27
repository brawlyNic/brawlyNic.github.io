// Prüft die Geschichte: node werkzeug/raumstation/pruefen.mjs
// 1. Die falsche Kaja benutzt nur Schnipsel aus echten Aufnahmen. 2. Alle Verweise stimmen. 3. Fertige Räume haben alle benannten Orte.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { SPRECHER, LOGS, SZENEN, KAPITEL } from '../../spiele/raumstation/geschichte.js';

const fehler = [], glatt = s => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const archiv = Object.values(LOGS).filter(l => l.wer === 'kaja').map(l => glatt(l.text.join(' ')));
const benutzt = new Set(), arten = new Set(['kriecher', 'jaeger', 'brutmutter']);
const zeile = (wo, [wer, text]) => {
  if (!SPRECHER[wer]) fehler.push(`${wo}: Sprecher ${wer} fehlt`);
  if (wer === 'echo') for (const s of Array.isArray(text) ? text : [fehler.push(`${wo}: echo braucht eine Liste`) && '']) if (!archiv.some(a => a.includes(glatt(s)))) fehler.push(`${wo}: „${s}“ steht in keiner Aufnahme von Kaja`);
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
  k.schritte.forEach((s, i) => {
    const wo = `${k.id}/${i + 1}`;
    if (s.art === 'szene') { gespielt.add(s.id); if (!SZENEN[s.id]) fehler.push(`${wo}: Szene ${s.id} fehlt`); }
    for (const n of [s.ort, s.zu, ...(s.orte || [])]) if (n) o.add(n);
    (s.zeilen || []).concat(s.falsch || []).forEach(z => zeile(wo, z));
    for (const w of [s.start, s.danach, ...(s.je || [])]) { wirkung(wo, w); (w?.neu || []).forEach(n => o.add(n[2])); }
    for (const w of s.wellen || []) { brut(wo, w); w.forEach(n => o.add(n[2])); }
    if (!['szene', 'funk'].includes(s.art) && !s.ziel) fehler.push(`${wo}: Ziel fehlt`);
  });
}
for (const id of Object.keys(LOGS)) if (!benutzt.has(id)) fehler.push(`Logbuch ${id} wird nie gefunden`);
for (const id of Object.keys(SZENEN)) if (!gespielt.has(id)) fehler.push(`Szene ${id} wird nie gespielt`);

const daten = new URL('../../spiele/raumstation/daten/', import.meta.url);
const datei = r => [`${r}/raum.bin`, `${r}.bin`, ...(r === 'deck' ? ['raum.bin'] : [])].map(n => new URL(n, daten)).find(u => fs.existsSync(u));
for (const [r, o] of Object.entries(orte)) {
  const u = datei(r); if (!u) { console.log(`${r}: noch kein Raum`); continue; }
  const p = zlib.gunzipSync(fs.readFileSync(u)), k = JSON.parse(p.subarray(4, 4 + p.readUInt32LE(0)).toString());
  const fehlt = [...o].filter(n => !k.punkte[n]); console.log(`${r}: ${fehlt.length ? 'es fehlen ' + fehlt.join(', ') : 'alle Orte da'}`);
}
const woerter = Object.values(LOGS).flatMap(l => l.text).join(' ').split(/\s+/).length;
console.log(`${KAPITEL.length} Kapitel, ${KAPITEL.reduce((a, k) => a + k.minuten, 0)} geplante Minuten, ${Object.keys(LOGS).length} Logbücher (${woerter} Wörter), Szenen ${Object.values(SZENEN).reduce((a, s) => a + s.sekunden, 0)} s`);
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
console.log('Geschichte in Ordnung');
