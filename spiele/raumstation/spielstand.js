// Spielstände: drei Plätze, dazu je Platz ein Stand am Anfang jedes erreichten Kapitels und der weiteste Stand.
// Kennt weder 3D noch HTML. Geprüft von werkzeug/raumstation/spielstand.test.mjs
//
// Ein Platz ist ein Objekt mit allen Merkern des Spiels ('handlung', 'training', 'fracht.kran', …). Einträge mit _ gehören dieser Datei:
//   _schwere   'leicht' | 'normal' | 'schwer'          _zuletzt  Zeitstempel der letzten Speicherung
//   _kapitel   { Kapitel: Merker am Kapitelanfang }    _weit     Merker an der weitesten Stelle
//   _durch     { kapitel, zeit }, sobald die Geschichte zu Ende gespielt ist. Kommen später Kapitel dazu, geht es dahinter weiter
import { EINSAETZE } from './geschichte-welt.js';
export const PLAETZE = [1, 2, 3];
export const SCHWERE = {          // schaden: Anteil des Schadens, den der Spieler einsteckt
  leicht: { name: 'Geschichte', satz: 'Du steckst viel weg. Für alle, die vor allem die Handlung erleben wollen.', schaden: .55 },
  normal: { name: 'Überleben', satz: 'So ist das Spiel gedacht.', schaden: 1 },
  schwer: { name: 'Albtraum', satz: 'Wenige Treffer reichen. Wer Lärm macht, stirbt.', schaden: 1.6 },
};
const NOTRATION = { pistole: true, granate: true, magazin: 12, schuss: 48, granaten: 1 };
const kopie = o => JSON.parse(JSON.stringify(o)), merker = s => Object.fromEntries(Object.entries(s).filter(([k]) => k[0] !== '_'));

/** speicher: { lies(name), setze(name, text) }. kapitel: Liste aus geschichte.js. gibtEs(raum): Ist der Raum gebaut? */
export function spielstaende(speicher, kapitel, gibtEs = () => true) {
  const schluessel = p => p === 1 ? 'stand' : 'stand.' + p;            // Platz 1 heißt wie früher, alte Spielstände gelten weiter
  const nummer = id => kapitel.findIndex(k => k.id === id), leer = s => !Object.keys(s).length;
  let platz = PLAETZE.includes(+speicher.lies('platz')) ? +speicher.lies('platz') : 1, probe = false, s;
  function lesen(p) { try { const o = JSON.parse(speicher.lies(schluessel(p))); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }
  const sichern = () => { if (!probe) speicher.setze(schluessel(platz), JSON.stringify(s)); };
  s = lesen(platz);
  // Ab der Eiswelt (Kapitel mit hub) gibt es keine feste Reihenfolge mehr, dort zählt die Zahl der erledigten Einsätze
  const HUB = kapitel.findIndex(k => k.hub), offen = n => HUB >= 0 && n >= HUB, ALT = ['schlucht', 'lager', 'wrack', 'passagier', 'sturm', 'tiefe', 'heim'], getan = h => h.fertig?.length ?? Math.floor(Math.max(0, ALT.indexOf(h.kapitel)) / 2);
  const rang = h => { const n = nummer(h?.kapitel); return n < 0 ? -1 : (offen(n) ? HUB + getan(h) + (n > HUB ? .5 : 0) : n) * 100 + (n === HUB ? 0 : h.schritt); };

  /** Wo es weitergeht: { kap, schritt } oder null. Verträgt Stände aus älteren Fassungen der Geschichte. */
  function stelle(o) {
    const kap = nummer(o.handlung?.kapitel); if (kap >= 0) return gibtEs(kapitel[kap].raum) ? { kap, schritt: o.handlung.schritt < kapitel[kap].schritte.length ? o.handlung.schritt : 0 } : null;
    const ende = geschafft(o), n = ende < 0 ? -1 : ende + 1; return n > 0 && n < kapitel.length && gibtEs(kapitel[n].raum) ? { kap: n, schritt: 0 } : null;
  }
  // Nummer des zuletzt abgeschlossenen Kapitels, wenn die Geschichte damals zu Ende war
  const geschafft = o => o._durch ? nummer(o._durch.kapitel) : o.handlung === null ? nummer('chor') : -1;
  function weiteste(o) { let n = Math.max(nummer(o.handlung?.kapitel), nummer(o._weit?.handlung?.kapitel), geschafft(o)); for (const id in o._kapitel) n = Math.max(n, nummer(id)); return Math.max(n, stelle(o)?.kap ?? -1); }

  const st = {
    get platz() { return platz; }, get schwere() { return SCHWERE[s._schwere] ? s._schwere : 'normal'; }, set schwere(v) { s._schwere = v; sichern(); },
    // ---------- Merker des laufenden Spiels (spiel.merker) ----------
    lies: k => s[k],
    setze(k, v) {
      if (k === 'handlung') {
        const alt = s.handlung; s.handlung = v; s._zuletzt = Date.now();
        if (v) {
          if (alt?.kapitel !== v.kapitel || !s._kapitel?.[v.kapitel]) if (v.schritt === 0) (s._kapitel ||= {})[v.kapitel] = kopie(merker(s));
          if (rang(v) >= rang(s._weit?.handlung)) s._weit = kopie(merker(s));
        } else if (alt && nummer(alt.kapitel) >= nummer(s._durch?.kapitel)) s._durch = { kapitel: alt.kapitel, zeit: alt.zeit };
      } else s[k] = v;
      sichern();
    },
    leeren() { const schwere = s._schwere; s = schwere ? { _schwere: schwere } : {}; sichern(); },
    /** Zum Ausprobieren (?raum=…): ab jetzt wird nichts mehr gespeichert */
    nurProbe() { probe = true; },

    // ---------- Menü ----------
    /** Kurzfassung eines Platzes, null wenn er leer ist */
    info(p = platz) {
      const o = p === platz ? s : lesen(p); if (leer(merker(o)) && !o._kapitel) return null;
      const wo = stelle(o), k = wo && kapitel[wo.kap], h = o.handlung || o._weit?.handlung; let n = 0; if (k) for (let i = wo.schritt; i < k.schritte.length && !n; i++) if (k.schritte[i].ziel) n = i + 1;
      if (!k && geschafft(o) < 0) return null;
      return { platz: p, kapitel: k, nummer: wo ? wo.kap + 1 : 0, offen: !!wo && offen(wo.kap), werke: (h?.fertig || []).filter(id => EINSAETZE.some(e => e.id === id && e.werk)).length, ziel: n ? k.schritte[n - 1].ziel : '', zeit: h?.zeit || o._durch?.zeit || 0, zuletzt: o._zuletzt || 0, durch: geschafft(o) >= 0, schwere: SCHWERE[o._schwere] ? o._schwere : 'normal', logs: h?.logs || [] };
    },
    /** Platz mit dem jüngsten Spiel ist der, auf dem zuletzt gespielt wurde */
    waehle(p) { platz = p; s = lesen(p); speicher.setze('platz', p); },
    neu(p, schwere) { platz = p; s = { _schwere: schwere }; speicher.setze('platz', p); sichern(); },
    loesche(p) { speicher.setze(schluessel(p), '{}'); if (p === platz) s = {}; },
    /** Erreichte Kapitel des Platzes: [{ kapitel, nummer, hier }] */
    kapitel() {
      const n = weiteste(s), wo = stelle(s), alt = Math.max(...[s.handlung, s._weit?.handlung].map(h => h && !h.fertig ? ALT.indexOf(h.kapitel) : -1), s._durch?.kapitel === 'heim' ? 9 : -1);
      return kapitel.map((k, i) => ({ kapitel: k, nummer: offen(i) ? 0 : i + 1, hier: wo?.kap === i })).filter((k, i) => (i <= n && !offen(i) || offen(i) && (k.hier || s._kapitel?.[k.kapitel.id] || ALT.includes(k.kapitel.id) && ALT.indexOf(k.kapitel.id) <= alt)) && gibtEs(k.kapitel.raum));
    },
    /** Weiteste Stelle, falls man gerade ein früheres Kapitel noch einmal spielt */
    get weit() { const a = stelle(s), w = s._weit && stelle(s._weit); return a && w && rang(s._weit.handlung) > rang(s.handlung) ? kapitel[w.kap] : null; },
    zurueck() { s = { ...eigenes(), ...kopie(s._weit) }; sichern(); },
    /** Macht den Stand spielbar und liefert den Raum, in dem es weitergeht */
    vorbereiten() {
      const wo = stelle(s); if (!wo) return null; const k = kapitel[wo.kap];
      if (s.handlung?.kapitel !== k.id) st.springe(k.id); else if (s.handlung.schritt !== wo.schritt) { s.handlung.schritt = wo.schritt; s.handlung.welle = 0; sichern(); }
      return k.raum;
    },
    /** Kapitel von vorn. Der weiteste Stand bleibt erhalten. */
    springe(id) {
      const da = s._kapitel?.[id], h = s._weit?.handlung || s.handlung || {}, n = nummer(id);
      const m = da ? kopie(da) : {             // Stand aus der Zeit, als es die Kapitelwahl noch nicht gab
        'film.container': n > nummer('fracht'), 'fracht.kran': n > nummer('fracht'),
        handlung: { kapitel: id, schritt: 0, logs: kopie(h.logs || []), funde: [], welle: 0, zeit: h.zeit || 0, ...n > 0 && { vorrat: { ...NOTRATION } } },
      };
      s = { ...eigenes(), ...m }; sichern();
    },
  };
  const eigenes = () => Object.fromEntries(Object.entries(s).filter(([k]) => k[0] === '_'));
  return st;
}
