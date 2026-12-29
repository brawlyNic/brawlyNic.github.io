// Auszeichnungen: was es gibt, wann man sie bekommt, und die Meldung am Rand. Gespeichert je Spielplatz im Merker '_erfolge' { id: Zeitstempel }, die Kapitelwahl löscht sie nicht.
import { EINSAETZE, WERKE } from './geschichte-welt.js';

/** ziel: Anzahl, ab der es zählt (mit Fortschritt im Menü). geheim: Der Satz steht erst da, wenn man sie hat */
export const ERFOLGE = [
  { id: 'station', name: 'Raus hier', satz: 'Verlass die Raumstation Erebos lebend.' },
  { id: 'werk1', name: 'Loch im Himmel', satz: 'Schalte das erste Schildwerk aus.' },
  { id: 'werk5', name: 'Freier Himmel', satz: 'Schalte alle fünf Schildwerke aus.', ziel: 5 },
  { id: 'mine', name: 'Stollen 4', satz: 'Spreng dir in der Mine Tiefenrausch den Weg frei.' },
  { id: 'motorrad', name: 'Kajas Motorrad', satz: 'Mach das Motorrad in der Talstation flott.' },
  { id: 'jeep', name: 'Mit Heizung', satz: 'Hol den Jeep aus der Fahrzeughalle Süd.' },
  { id: 'waffen', name: 'Drei Marken', satz: 'Öffne den Tresor der Wache.' },
  { id: 'runde', name: 'Einmal rundherum', satz: 'Fahr geradeaus, bis du wieder am Anfang bist.' },
  { id: 'orte', name: 'Kartenzeichner', satz: 'Entdecke alle Orte der Eiswelt.', ziel: 10 },
  { id: 'nacht', name: 'Nachtfahrt', satz: 'Fahr fünf Minuten lang durch die Nacht.', ziel: 300 },
  { id: 'sprung', name: 'Kurz geflogen', satz: 'Bleib mit einem Fahrzeug zwei Sekunden in der Luft.' },
  { id: 'jagd', name: 'Aufgeräumt', satz: 'Erledige hundert Kreaturen.', ziel: 100 },
  { id: 'rammen', name: 'Vorfahrt', satz: 'Überfahr zehn Tiere.', ziel: 10 },
  { id: 'koloss', name: 'Gegen die Wand', satz: 'Besiege den Koloss im Weltraumhafen.', geheim: true },
  { id: 'logs', name: 'Archivar', satz: 'Finde 25 Logbücher.', ziel: 25 },
  { id: 'ende', name: 'Nach Hause', satz: 'Entkomme von Nyx.' },
];
const STIL = `
#e-meldung{position:fixed;left:50%;top:max(84px,calc(env(safe-area-inset-top) + 78px));z-index:5;display:flex;align-items:center;gap:14px;padding:11px 22px 12px 14px;background:#0a1216f2;color:#fff;clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%);transform:translate(-50%,-30px);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1),opacity .4s;pointer-events:none;max-width:calc(100vw - 32px)}
#e-meldung.an{transform:translate(-50%,0);opacity:1}
#e-meldung svg{width:42px;height:42px;flex:none}#e-meldung small{display:block;font-size:16px;color:#ffb38a;line-height:1.2}#e-meldung b{display:block;font-size:22px;line-height:1.2;font-weight:600}
.e-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:10px}
.e-liste>div{display:flex;gap:13px;align-items:center;padding:12px 14px;background:#ffffff0d;color:#a9b9ba;font-size:17px;line-height:1.3}
.e-liste svg{width:40px;height:40px;flex:none;opacity:.35;filter:grayscale(1)}.e-liste b{display:block;font-size:20px;font-weight:600;color:#d3dede;line-height:1.2}
.e-liste .da{background:#e2682a26;color:#dfe8e6}.e-liste .da svg{opacity:1;filter:none}.e-liste .da b{color:#fff}
.e-liste i{display:block;height:4px;margin-top:7px;background:linear-gradient(90deg,#ffb35c var(--k),#ffffff26 var(--k))}`;
const BILD = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 43 13v22L24 46 5 35V13z" fill="#e2682a"/><path d="M24 7.5 38.3 15.8v16.4L24 40.5 9.7 32.2V15.8z" fill="#1a0d06"/><path d="m24 13 3.3 7.3 8 .9-6 5.3 1.7 7.9L24 30.4l-7 4 1.7-7.9-6-5.300 8-.9z" fill="#ffb35c"/></svg>';

export function einrichten(spiel) {
  const { merker } = spiel, stil = document.createElement('style'), feld = document.createElement('div'); stil.textContent = STIL; document.head.append(stil); feld.id = 'e-meldung'; feld.setAttribute('role', 'status'); document.body.append(feld);
  const lies = () => merker.lies('_erfolge') || {}, zahl = () => merker.lies('_zahlen') || {}, reihe = []; let laeuft = false, luft = 0, nacht = 0;
  function zeigen() { if (laeuft || !reihe.length) return; laeuft = true; const e = reihe.shift(); feld.innerHTML = `${BILD}<span><small>Auszeichnung</small><b></b></span>`; feld.querySelector('b').textContent = e.name; feld.classList.add('an'); spiel.klang.erledigt?.(); setTimeout(() => { feld.classList.remove('an'); setTimeout(() => { laeuft = false; zeigen(); }, 600); }, 4200); }
  function geben(id) { const da = lies(); if (da[id]) return; const e = ERFOLGE.find(q => q.id === id); if (!e) return; merker.setze('_erfolge', { ...da, [id]: Date.now() }); reihe.push(e); zeigen(); }
  /** Zähler hochsetzen oder auf einen Stand bringen, am Ziel gibt es die Auszeichnung */
  function zaehlen(id, n, setzen) { const z = zahl(), neu = setzen ? Math.max(z[id] || 0, n) : (z[id] || 0) + n; if (neu === z[id]) return; merker.setze('_zahlen', { ...z, [id]: neu }); if (neu >= ERFOLGE.find(q => q.id === id).ziel) geben(id); }

  spiel.an('einsatz', id => { const n = spiel.handlung?.werke().length || 0, e = EINSAETZE.find(q => q.id === id); if (id === 'mine') geben('mine'); if (id === 'bunker') geben('waffen'); if (e?.gibt) geben(e.gibt); if (n) geben('werk1'); zaehlen('werk5', n, true); if (n >= WERKE.length) geben('werk5'); });
  spiel.an('entdeckt', (id, n, alle) => { zaehlen('orte', n, true); if (n >= alle) geben('orte'); }); spiel.an('umrundet', () => geben('runde'));
  spiel.an('alientod', w => { zaehlen('jagd', 1); if (w.art === 'koloss_befallen') geben('koloss'); if (spiel.fahrzeuge?.faehrt && w.gerammt) zaehlen('rammen', 1); });
  spiel.an('raum', r => { if (spiel.probe) return; if (r.draussen && spiel.handlung?.stand()) geben('station'); });
  spiel.an('durchgespielt', () => geben('ende'));
  spiel.an('takt', dt => {
    if (!spiel.laeuft || !spiel.fahrzeuge?.faehrt) return; const d = spiel.fahrzeuge.da?.get(spiel.fahrzeuge.faehrt); luft = d?.f.luft > .05 ? luft + dt : 0; if (luft > 2) geben('sprung');
    if (spiel.raum.nacht > .6 && Math.abs(d?.f.v || 0) > 4) { nacht += dt; if (nacht > 5) { zaehlen('nacht', 5); nacht = 0; } }
  });
  spiel.erfolge = {
    geben,
    /** Seite im Menü */
    seite(inhalt) {
      const da = lies(), z = { ...zahl(), logs: Math.max(zahl().logs || 0, merker.lies('handlung')?.logs?.length || 0) }, l = document.createElement('div'), p = document.createElement('p'); p.textContent = `${Object.keys(da).length} von ${ERFOLGE.length} erreicht.`; l.className = 'e-liste';
      for (const e of [...ERFOLGE].sort((a, b) => !!da[b.id] - !!da[a.id])) { const d = document.createElement('div'); d.innerHTML = BILD + '<span><b></b></span>'; if (da[e.id]) d.className = 'da'; const s = d.querySelector('span'); s.firstChild.textContent = e.name; s.append(e.geheim && !da[e.id] ? 'Noch geheim.' : e.satz); if (e.ziel && !da[e.id]) { const i = document.createElement('i'); i.style.setProperty('--k', Math.min(100, (z[e.id] || 0) / e.ziel * 100) + '%'); s.append(i); } l.append(d); }
      inhalt.append(p, l);
    },
    logs(n) { zaehlen('logs', n, true); },
  };
}
