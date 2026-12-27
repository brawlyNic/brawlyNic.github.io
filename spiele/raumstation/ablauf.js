// Spielt geschichte.js ab: Ziele, Funk, Logbücher, Begegnungen und Speicherpunkte. Kennt weder 3D noch HTML, das liefern
// welt (Raum, Spieler, Aliens, Vorrat, gebaut in handlung.js) und anzeige (Text auf dem Schirm).
import { LOGS, SZENEN, ORTE, KAPITEL } from './geschichte.js';

const REICHWEITE = 1.9, NOTVORRAT = 24, KNAPP = 8, REDEZEIT = 25;
const echtesFehlen = new Set();

/** welt: { raeume, punkte, ich, blick() → [x, z], wechsle(raum, variante) → Promise, tuer(offen, zielraum) → true, wenn die Tür selbst weiterführt,
 *  licht(0..1), bewege?(schritt, ort, 0..1), fortschritt?(0..1), heile?(punkte), schone?(Anteil des Schadens), szene(id) → Promise<true, wenn gezeigt>, aliens?: { neu, anzahl, leeren }, vorrat?: { sammeln, bestand, setzen }, lies(), setze(stand) } */
export function ablauf(welt, anzeige, kapitel = KAPITEL) {
  const h = { kap: 0, schritt: 0, logs: [], funde: new Set(), zeit: 0, laeuft: false, nutzen: false, druck: false, ziele: [] };
  const gemeldet = new Set(), eigene = new Set();       // eigene: Griffe, die ein Raum selbst anmeldet
  let s = null, offen = [], stelle = 0, uhr = 0, frist = 0, welle = 0, naechste = 0, nachschub = 0, halten = 0, ziel = null, traegt = null, durchgang = 0, selbst = false, greift = null, leer = true, pech = 0;      // pech: Niederlagen im selben Schritt

  const K = () => kapitel[h.kap];
  const ort = name => {
    const p = welt.punkte[name] || welt.punkte.ziele?.[name] || ORTE[K().raum]?.[name];
    if (!p && !echtesFehlen.has(K().raum + name)) { echtesFehlen.add(K().raum + name); console.warn(`Handlung: Ort ${name} fehlt in ${K().raum}`); }
    return p && (p.length === 2 ? [p[0], 1.2, p[1]] : p);
  };
  const abstand = p => Math.hypot(p[0] - welt.ich.x, p[2] - welt.ich.z);

  // ---------- Wirkungen ----------
  function erscheinen(liste) {
    for (const [art, anzahl, name, zustand] of liste || []) {
      const p = welt.aliens && ort(name); if (!p) continue;
      for (let i = 0; i < anzahl; i++) {
        const w = i * 2.4, r = anzahl > 1 ? .7 : 0;
        welt.aliens.neu(art, { x: p[0] + Math.cos(w) * r, z: p[2] + Math.sin(w) * r, drehung: Math.atan2(welt.ich.x - p[0], welt.ich.z - p[2]), zustand });
      }
    }
  }
  function finden(id, stumm) {
    if (!h.logs.includes(id)) h.logs.push(id);
    const l = LOGS[id]; anzeige.archiv(h.logs);
    if (!stumm) anzeige.funk(l.text.map(t => [l.wer, t]), `${l.titel} · Tag ${l.tag}`);
  }
  function geben(g) {
    if (!g || !welt.vorrat) return;
    const da = welt.vorrat.sammeln(g.munition || 0, g.granaten || 0), teile = [];
    if (da?.schuss) teile.push(`${da.schuss} Schuss`); if (da?.granaten) teile.push(da.granaten === 1 ? '1 Granate' : `${da.granaten} Granaten`);
    if (teile.length) anzeige.meldung('+ ' + teile.join(', '));
  }
  function wirken(w) {
    if (!w) return;
    if (w.licht != null) welt.licht(w.licht);
    if (w.log) finden(w.log, w.stumm);
    if (w.funk) anzeige.funk(w.funk);
    geben(w.gib); erscheinen(w.neu);
  }

  // ---------- Speichern ----------
  function speichern() {
    welt.setze({ kapitel: K().id, schritt: h.schritt, logs: h.logs, funde: [...h.funde], welle: Math.max(0, welle - 1), zeit: Math.round(h.zeit), vorrat: welt.vorrat?.bestand() });
  }
  const gibtEs = kap => kap < kapitel.length && welt.raeume.includes(kapitel[kap].raum);
  h.stand = () => { const d = welt.lies(), kap = kapitel.findIndex(k => k.id === d?.kapitel); return kap >= 0 && gibtEs(kap) && d.schritt < kapitel[kap].schritte.length ? { ...d, kap } : null; };

  // ---------- Ablauf ----------
  async function betreten(kap, schritt, abWelle = 0) {
    const d = ++durchgang; h.laeuft = false; s = null; ziel = null; anzeige.ziel(null); anzeige.griff(null);
    if (!gibtEs(kap)) {
      welt.setze(null); anzeige.ende(kap >= kapitel.length, h.zeit); return;
    }
    h.kap = kap; h.schritt = Math.min(schritt, K().schritte.length - 1); let hell = K().licht ?? 1;
    for (const alt of K().schritte.slice(0, h.schritt)) hell = alt.danach?.licht ?? hell; eigene.clear(); welt.aliens?.leeren();
    await welt.wechsle(K().raum, K().variante); if (d !== durchgang) return;
    welt.licht(hell); welt.tuer(false); K().schritte.forEach((q, i) => { for (const o of q.orte || []) welt.bewege?.(q, o, i < h.schritt ? 1 : 0); });
    anzeige.kapitel(K().titel, K().ort); h.laeuft = true; beginnen(abWelle);
  }
  /** abWelle: nach einer Niederlage geht ein langer Kampf bei der letzten Welle weiter, nicht von vorn */
  function beginnen(abWelle = 0) {
    const k = K();
    if (h.schritt >= k.schritte.length) { betreten(h.kap + 1, 0); return; }
    s = k.schritte[h.schritt]; stelle = uhr = welle = naechste = nachschub = halten = 0; traegt = null; frist = s.frist || 0;
    offen = (s.orte || []).map((name, i) => ({ name, i })).filter(o => ort(o.name));
    if (abWelle && s.wellen) { welle = Math.min(abWelle, s.wellen.length - 1); uhr = welle * (s.alle || 0); if (!s.alle) naechste = 3; }
    leer = true; speichern(); welt.fortschritt?.(h.schritt / Math.max(1, k.schritte.length - 1)); anzeige.ziel(s.ziel || null);
    if (s.start) wirken(s.start);
    if (s.art === 'ausgang') { selbst = gibtEs(h.kap + 1) && welt.tuer(true, kapitel[h.kap + 1].raum); return; }
    if (s.art === 'szene') return;            // beginnt in takt, sobald der laufende Funkspruch zu Ende ist
    if (s.art === 'funk') { anzeige.funk(s.zeilen); weiter(); }
    else if (s.art === 'signal' && gemeldet.delete(s.name)) weiter();
    else if ((s.orte && !offen.length) || (s.art === 'geh' && !ort(s.ort)) || (/kampf|halte/.test(s.art) && !welt.aliens)) weiter();
  }
  async function szene(schritt) {
    const d = durchgang; h.laeuft = false; anzeige.stille(); anzeige.griff(null); anzeige.marken([]);
    // Solange eine Szene noch nicht gebaut ist, laufen ihre Sätze als Untertitel
    try { if (await welt.szene?.(schritt.id) !== true) await anzeige.funk(SZENEN[schritt.id].text); } catch (f) { console.error(f); }
    if (d === durchgang && s === schritt) { h.laeuft = true; weiter(); }
  }
  function weiter() {
    const alt = s; s = null; pech = 0; welt.schone?.(1); welt.heile?.(/kampf|halte/.test(alt.art) ? 100 : alt.orte ? 25 : 0); wirken(alt.danach); if (alt.ziel) anzeige.erledigt(); h.schritt++; beginnen();
  }

  function erreicht(o) {
    welt.bewege?.(s, traegt ? s.zu : o.name, 1);
    if (s.art === 'folge') {
      if (o.name !== s.orte[stelle]) { stelle = 0; for (const q of s.orte) welt.bewege?.(s, q, 0); offen = s.orte.map((name, i) => ({ name, i })).filter(q => ort(q.name)); anzeige.funk(s.falsch); return; }
      stelle++;
    }
    if (s.art === 'bringe' && !traegt) { traegt = o; anzeige.meldung('Bring sie zum Ziel'); return; }
    const fertig = traegt || o; traegt = null; offen = offen.filter(q => q !== fertig);
    const n = s.orte.length - offen.length - 1;
    if (offen.length) anzeige.meldung(`${n + 1} von ${s.orte.length}`);
    const wirkung = s.je?.[n]; wirken(wirkung); if (!offen.length) weiter();
  }

  // Was sich gerade benutzen lässt: Ziele des Schritts und freiwillige Funde
  function griffe() {
    const l = [];
    if (s.orte) {
      if (traegt) l.push({ p: ort(s.zu), text: s.knopfZu, dauer: s.halten, ort: s.zu, tun: () => erreicht(traegt) });
      else for (const o of offen) l.push({ p: ort(o.name), text: s.knopf, dauer: s.halten, ort: o.name, tun: () => erreicht(o) });
    }
    if (s.art === 'ausgang' && !selbst && ort('ausgang')) l.push({ p: ort('ausgang'), text: s.knopf || 'Weitergehen', dauer: .4, tun: weiter });
    for (const f of K().funde || []) {
      const id = `${K().id}/${f.ort}`; if (h.funde.has(id)) continue;
      const p = ort(f.ort); if (p) l.push({ p, text: f.knopf, dauer: .6, fund: true, tun: () => { h.funde.add(id); if (f.log) finden(f.log); geben(f.gib); speichern(); } });
    }
    return l.concat(...eigene);
  }
  /** Eigener Griff eines Raums: benutzen([x, y, z], 'Schießbahn einschalten', fn). Gibt eine Funktion zum Entfernen zurück. */
  h.benutzen = (p, text, fn, dauer = 0) => { const g = { p, text, dauer, fund: true, tun: fn }; eigene.add(g); return () => eigene.delete(g); };

  h.takt = dt => {
    if (!h.laeuft || !s) return;
    h.zeit += dt; uhr += dt;
    if (s.art === 'szene') { if (anzeige.leer?.() !== false || uhr > REDEZEIT) szene(s); return; }
    if (frist && (frist -= dt) <= 0) { h.verloren('Die Station ist auseinandergebrochen.'); return; }

    // Wer im Kampf leergeschossen ist, bekommt alle 20 Sekunden ein Magazin, sonst käme man nicht weiter
    if (welt.vorrat && uhr > nachschub && welt.aliens?.anzahl() > 0) { const b = welt.vorrat.bestand(); if ((b.schuss || 0) + (b.magazin || 0) < KNAPP) { geben({ munition: 12 }); nachschub = uhr + 20; } }

    // Sobald alles still ist, kommt man zu Atem
    if (welt.aliens) { const still = welt.aliens.anzahl() === 0; if (still && !leer) welt.heile?.(40); leer = still; }

    const l = griffe(), [bx, bz] = welt.blick(); let nah = null, wert = -Infinity;
    for (const g of l) {
      const d = abstand(g.p); if (d > REICHWEITE) continue;
      const v = d < .35 ? 1 : ((g.p[0] - welt.ich.x) * bx + (g.p[2] - welt.ich.z) * bz) / d;
      if (v > .45 && v - d * .15 > wert) { nah = g; wert = v - d * .15; }
    }
    const schluessel = nah && nah.text + nah.p; if (schluessel !== ziel) { if (greift && greift.s === s) welt.bewege?.(s, greift.ort, 0); greift = null; halten = 0; ziel = schluessel; }
    const druck = h.nutzen || h.druck; h.druck = false;
    if (nah && druck) halten += dt; else halten = Math.max(0, halten - dt * 3);
    const dauer = nah?.dauer || 0;
    if (nah?.ort && dauer && (halten > 0 || greift)) { greift = halten > 0 ? { s, ort: nah.ort } : null; welt.bewege?.(s, nah.ort, Math.min(.999, halten / dauer)); }
    anzeige.griff(nah && { text: nah.text, anteil: dauer ? Math.min(1, halten / dauer) : 0 });

    const marken = l.filter(g => !g.fund).map(g => g.p);
    if (s.art === 'geh') marken.push(ort(s.ort));
    if (s.art === 'ausgang' && selbst && ort('ausgang')) marken.push(ort('ausgang'));
    h.ziele = marken; anzeige.marken(marken); anzeige.uhr(frist || (s.art === 'halte' ? Math.max(0, s.sekunden - uhr) : null), !!frist);

    if (nah && druck && halten >= dauer) { halten = 0; greift = null; h.nutzen = false; nah.tun(); return; }
    if (s.art === 'geh') { if (abstand(ort(s.ort)) < (s.weite || 1.7)) weiter(); }
    else if (s.art === 'kampf') {
      if (uhr < naechste || welt.aliens.anzahl() > 0) return;
      if (welle < s.wellen.length) { erscheinen(s.wellen[welle++]); naechste = uhr + 1.5; speichern(); } else weiter();
    } else if (s.art === 'halte') {
      if (welle < s.wellen.length && uhr >= welle * s.alle) { erscheinen(s.wellen[welle++]); speichern(); }
      if (uhr >= s.sekunden) weiter();
    }
  };

  h.melde = name => { if (s?.art === 'signal' && s.name === name && h.laeuft) weiter(); else gemeldet.add(name); };
  h.verloren = grund => { if (!h.laeuft) return; h.laeuft = false; h.nutzen = false; pech++; welt.schone?.(Math.max(.4, 1 - pech * .15)); anzeige.stille(); anzeige.verloren(grund || 'Es hat dich gehört.'); };
  /** Der Spieler ist durch eine Tür in einen anderen Raum gegangen */
  h.angekommen = raum => { if (h.laeuft && s?.art === 'ausgang' && kapitel[h.kap + 1]?.raum === raum) weiter(); };
  h.neu = (kap = Math.max(0, kapitel.findIndex((k, i) => gibtEs(i)))) => { h.logs = []; h.funde.clear(); gemeldet.clear(); h.zeit = 0; anzeige.stille(); anzeige.archiv([]); return betreten(kap, 0); };
  h.laden = () => {
    const d = h.stand(); if (!d) return h.neu();
    h.logs = d.logs.filter(id => LOGS[id]); h.funde = new Set(d.funde); h.zeit = d.zeit; anzeige.stille(); anzeige.archiv(h.logs);
    if (d.vorrat && welt.vorrat) { welt.vorrat.setzen(d.vorrat); if ((d.vorrat.schuss || 0) < NOTVORRAT) welt.vorrat.sammeln(NOTVORRAT - (d.vorrat.schuss || 0), 0); }
    return betreten(d.kap, d.schritt, d.welle || 0);
  };
  return h;
}
