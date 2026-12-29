// Spielt geschichte.js ab: Ziele, Funk, Logbücher, Begegnungen und Speicherpunkte. Kennt weder 3D noch HTML, das liefern
// welt (Raum, Spieler, Aliens, Vorrat, gebaut in handlung.js) und anzeige (Text auf dem Schirm).
import { LOGS, SZENEN, ORTE, KAPITEL, EINSAETZE } from './geschichte.js';

const REICHWEITE = 1.9, NOTVORRAT = 24, KNAPP = 8, REDEZEIT = 25;
const PEILUNG = .16, WARM = 5, FROST = 5;             // Peilung: erlaubte Abweichung im Bogenmaß. Wärme: Umkreis in Metern. Frost: Schaden je Sekunde
const POSTEN = { bolzen: 'Bolzen', gas: 'Gas', zellen: 'Ladungen', kerne: 'Impulskerne', spulen: 'Spulen' };
const echtesFehlen = new Set();

/** welt: { raeume, punkte, ich, blick() → [x, z], wechsle(raum, variante) → Promise, tuer(offen, zielraum) → true, wenn die Tür selbst weiterführt,
 *  licht(0..1), bewege?(schritt, ort, 0..1), fortschritt?(0..1), heile?(punkte), schone?(Anteil des Schadens), szene(id) → Promise<true, wenn gezeigt>, aliens?: { neu, anzahl, leeren }, vorrat?: { sammeln, bestand, setzen }, lies(), setze(stand),
 *  tuerort?(gebaeude) → Tür in der offenen Welt, verfolgter?() → Ort der Wegmarke dort, draussen?(h, woher) vor und zurueck?(h, woher) nach dem Betreten der offenen Welt. woher: { von: Einsatz, neu: gerade geschafft } | { start } | { laden }, kalt?() → 0 bis 1, warm?() → true am warmen Fleck der Welt,
 *  schaden?(menge, satz), schmelzbar?(ort) → true, wenn dort Eis zum Wegbrennen ist,
 *  hand?: { zeige(griff, 0..1, vorwärts) → 0..1 für den Raum, fertig(griff), dauer(griff) → Sekunden, stand(ort, 0..1) }: Handbewegungen, siehe aktion.js } */
// Die Eiswelt (Kapitel mit hub) ist offen: Von dort beginnen die Einsätze in beliebiger Folge, jeder läuft über seine Kapitel und endet wieder draußen.
export const einsatzVon = id => EINSAETZE.find(e => e.kapitel.includes(id));
/** Welche Einsätze ein alter Spielstand hinter sich hat: Früher liefen die Kapitel in fester Folge */
export const FRUEHER = { schlucht: [], lager: [], wrack: ['bohrlager'], passagier: ['bohrlager'], sturm: ['bohrlager', 'wrack'], tiefe: ['bohrlager', 'wrack'], heim: ['bohrlager', 'wrack', 'kern'] };
export function ablauf(welt, anzeige, kapitel = KAPITEL) {
  const h = { kap: 0, schritt: 0, logs: [], funde: new Set(), zeit: 0, laeuft: false, nutzen: false, druck: false, ziele: [], fertig: [], unterbrochen: {} };      // fertig: abgeschlossene Einsätze, unterbrochen: { Einsatz: { kapitel, schritt } }
  const gemeldet = new Set(), eigene = new Set();       // eigene: Griffe, die ein Raum selbst anmeldet
  let s = null, offen = [], stelle = 0, uhr = 0, frist = 0, welle = 0, naechste = 0, nachschub = 0, halten = 0, ziel = null, traegt = null, durchgang = 0, selbst = false, greift = null, vonselbst = null, wollte = false, leer = true, waerme = 1, peilt = 0, pech = 0;      // pech: Niederlagen im selben Schritt

  const K = () => kapitel[h.kap], HUB = kapitel.findIndex(k => k.hub), nummer = id => kapitel.findIndex(k => k.id === id);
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
        try { welt.aliens.neu(art, { x: p[0] + Math.cos(w) * r, z: p[2] + Math.sin(w) * r, drehung: Math.atan2(welt.ich.x - p[0], welt.ich.z - p[2]), zustand }); } catch (f) { console.warn('Handlung: Wesen', art, f); }
      }
    }
  }
  function finden(id, stumm) {
    if (!h.logs.includes(id)) { h.logs.push(id); welt.gefunden?.(h.logs.length); }
    const l = LOGS[id]; anzeige.archiv(h.logs);
    if (!stumm) anzeige.funk(l.text.map(t => [l.wer, t]), `${l.titel} · Tag ${l.tag}`);
  }
  function geben(g) {
    if (!g || !welt.vorrat) return;
    const da = welt.vorrat.sammeln(g.munition || 0, g.granaten || 0, g), teile = [];
    if (da?.waffe) teile.push(da.waffe); if (da?.schuss) teile.push(`${da.schuss} Schuss`); if (da?.granaten) teile.push(da.granaten === 1 ? '1 Granate' : `${da.granaten} Granaten`);
    for (const k in POSTEN) if (da?.[k]) teile.push(`${da[k]} ${POSTEN[k]}`);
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
    welt.setze({ kapitel: K().id, schritt: h.schritt, logs: h.logs, funde: [...h.funde], welle: Math.max(0, welle - 1), stelle: s?.art === 'weg' ? stelle : 0, fertig: [...h.fertig], unterbrochen: { ...h.unterbrochen }, zeit: Math.round(h.zeit), vorrat: welt.vorrat?.bestand() });
  }
  h.sichern = () => { if (h.laeuft && s) speichern(); };
  const gibtEs = kap => kap < kapitel.length && welt.raeume.includes(kapitel[kap].raum);
  h.stand = () => { const d = welt.lies(), kap = kapitel.findIndex(k => k.id === d?.kapitel); return kap >= 0 && gibtEs(kap) && d.schritt < kapitel[kap].schritte.length ? { ...d, kap } : null; };

  // ---------- Einsätze der offenen Welt ----------
  const erledigt = id => h.fertig.includes(id);
  /** 'fertig' | 'offen' | 'gesperrt' */
  h.zustand = e => erledigt(e.id) ? 'fertig' : e.kapitel.every(k => gibtEs(nummer(k))) && (e.braucht || []).every(erledigt) ? 'offen' : 'gesperrt';
  h.werke = () => EINSAETZE.filter(e => e.werk && erledigt(e.id)).map(e => e.werk);
  h.imHub = () => !!K()?.hub; h.einsatz = () => HUB >= 0 ? einsatzVon(K()?.id) : null;
  /** Kapitel, das auf dieses folgt */
  function folge(kap = h.kap) { const e = HUB >= 0 && einsatzVon(kapitel[kap]?.id); if (!e) return kap + 1; const i = e.kapitel.indexOf(kapitel[kap].id); return i + 1 < e.kapitel.length ? nummer(e.kapitel[i + 1]) : e.art === 'flucht' ? kapitel.length : HUB; }
  h.beginnen = id => { const e = EINSAETZE.find(q => q.id === id); if (!e || h.zustand(e) !== 'offen') return; const u = h.unterbrochen[id]; delete h.unterbrochen[id]; anzeige.stille(); return betreten(nummer(u?.kapitel || e.kapitel[0]), u?.schritt || 0); };
  /** Einsatz verlassen und später dort weitermachen */
  h.abbrechen = () => { const e = h.einsatz(); if (!e || !h.laeuft) return; h.unterbrochen[e.id] = { kapitel: K().id, schritt: h.schritt }; anzeige.stille(); return betreten(HUB, 0, 0, 0, { von: e.id }); };

  // ---------- Ablauf ----------
  const fertigeOrte = bis => new Set(K().schritte.slice(0, bis).flatMap(q => q.orte || []));
  async function betreten(kap, schritt, abWelle = 0, abStelle = 0, woher = null) {
    const d = ++durchgang; h.laeuft = false; s = null; ziel = null; waerme = 1; anzeige.ziel(null); anzeige.griff(null); anzeige.wahl?.(null); anzeige.pegel?.(null); anzeige.frost?.(0);
    if (!gibtEs(kap)) {
      welt.setze(null); anzeige.ende(kap >= kapitel.length, h.zeit); return;
    }
    h.kap = kap; h.schritt = Math.min(schritt, K().schritte.length - 1); let hell = K().licht ?? 1;
    for (const alt of K().schritte.slice(0, h.schritt)) hell = alt.danach?.licht ?? hell; eigene.clear(); welt.aliens?.leeren();
    if (K().hub) welt.draussen?.(h, woher);
    await welt.wechsle(K().raum, K().variante); if (d !== durchgang) return;
    welt.licht(hell); welt.tuer(false); K().schritte.forEach((q, i) => { for (const o of q.orte || []) { welt.bewege?.(q, o, i < h.schritt ? 1 : 0); if (i < h.schritt || !fertigeOrte(h.schritt).has(o)) welt.hand?.stand(o, i < h.schritt ? 1 : 0, { rolle: q.rolle }); } if (q.art === 'bringe') welt.hand?.stand(q.zu, i < h.schritt ? 1 : 0, { anzahl: q.orte.length }); });
    for (const f of K().funde || []) if (h.funde.has(`${K().id}/${f.ort}`)) welt.hand?.stand(f.ort, 1);
    anzeige.kapitel(K().titel, K().ort); h.laeuft = true;
    beginnen(abWelle, abStelle); if (K().hub) welt.zurueck?.(h, woher);
  }
  /** abWelle: nach einer Niederlage geht ein langer Kampf bei der letzten Welle weiter, nicht von vorn */
  function beginnen(abWelle = 0, abStelle = 0) {
    const k = K();
    if (h.schritt >= k.schritte.length) {
      const e = h.einsatz(), n = folge(); if (!e || n !== HUB) { betreten(n, 0, 0, 0, n === HUB ? { start: true } : null); return; }
      if (!erledigt(e.id)) h.fertig.push(e.id); betreten(HUB, 0, 0, 0, { von: e.id, neu: true }); return;
    }
    s = k.schritte[h.schritt]; peilt = stelle = uhr = welle = naechste = nachschub = halten = 0; traegt = vonselbst = null; frist = s.frist || 0;
    offen = (s.orte || []).map((name, i) => ({ name, i })).filter(o => ort(o.name));
    if (abWelle && s.wellen) { welle = Math.min(abWelle, s.wellen.length - 1); uhr = welle * (s.alle || 0); if (!s.alle) naechste = 3; }
    if (s.art === 'weg') { stelle = Math.min(abStelle, s.orte.length - 1); while (stelle < s.orte.length && !ort(s.orte[stelle])) stelle++; }
    leer = true; speichern(); welt.fortschritt?.(h.schritt / Math.max(1, k.schritte.length - 1)); anzeige.ziel(s.ziel || null);
    if (s.start) wirken(s.start);
    if (s.art === 'frei') return;
    if (s.art === 'ausgang') { const n = folge(); selbst = gibtEs(n) && welt.tuer(true, kapitel[n].raum); return; }
    if (s.art === 'szene') return;            // beginnt in takt, sobald der laufende Funkspruch zu Ende ist
    if (s.art === 'funk') { anzeige.funk(s.zeilen); weiter(); }
    else if (s.art === 'wahl') { if (anzeige.wahl) naechste = .1; else weiter(); }
    else if (s.art === 'weg') { if (stelle >= s.orte.length) weiter(); }
    else if (s.art === 'schmelze') { if (!ort(s.ort) || gemeldet.delete('geschmolzen/' + s.ort)) weiter(); }
    else if (s.art === 'peile' && !ort(s.ort)) weiter();
    else if (s.art === 'signal' && gemeldet.delete(s.name)) weiter();
    else if ((s.orte && !offen.length) || (s.art === 'geh' && !ort(s.ort)) || (/kampf|halte/.test(s.art) && !welt.aliens)) weiter();
  }
  // Eine Antwort wählen: Falsche Antworten haben Folgen, danach fragt das Spiel noch einmal
  function fragen() {
    const d = durchgang, schritt = s; anzeige.griff(null);
    anzeige.wahl(s.ziel, s.optionen.map(o => o.text), n => {
      if (d !== durchgang || s !== schritt) return;
      const o = s.optionen[n]; anzeige.wahl(null); wirken(o); if (o.richtig) weiter(); else naechste = uhr + 4;
    });
  }
  async function szene(schritt) {
    const d = durchgang; h.laeuft = false; anzeige.stille(); anzeige.griff(null); anzeige.marken([]);
    // Solange eine Szene noch nicht gebaut ist, laufen ihre Sätze als Untertitel
    try { if (await welt.szene?.(schritt.id) !== true) await anzeige.funk(SZENEN[schritt.id].text); } catch (f) { console.error(f); }
    if (d === durchgang && s === schritt) { h.laeuft = true; weiter(); }
  }
  function weiter() {
    const alt = s; s = null; pech = 0; anzeige.pegel?.(null); welt.schone?.(1); welt.heile?.(/kampf|halte/.test(alt.art) ? 100 : alt.orte ? 25 : 0); wirken(alt.danach); if (alt.ziel) anzeige.erledigt(); h.schritt++; beginnen();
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
    if (s.art === 'frei') for (const e of EINSAETZE) { const p = h.zustand(e) !== 'gesperrt' && welt.tuerort?.(e.ort); if (p && !erledigt(e.id)) l.push({ p, text: h.unterbrochen[e.id] ? e.tuer + ' (weiter)' : e.tuer, dauer: .4, ohne: true, fund: true, weit: 2.6, tun: () => h.beginnen(e.id) }); }
    else if (s.art !== 'ausgang' && !frist && h.einsatz()?.kapitel.length === 1 && h.einsatz().art !== 'flucht') l.push({ p: ort('ausgang'), text: 'Zurück in die Eiswelt', dauer: 1.2, ohne: true, fund: true, tun: h.abbrechen });
    if (s.orte && s.art !== 'weg') {
      if (traegt) l.push({ p: ort(s.zu), text: s.knopfZu, dauer: s.halten, ort: s.zu, zug: true, art: s.griffZu, rolle: 'zu', tun: () => erreicht(traegt) });
      else for (const o of offen) l.push({ p: ort(o.name), text: s.knopf, dauer: s.halten, ort: o.name, zug: true, art: s.griff, rolle: s.art === 'bringe' ? 'holen' : s.rolle, tun: () => erreicht(o) });
    }
    if (s.art === 'ausgang' && !selbst && ort('ausgang')) l.push({ p: ort('ausgang'), text: s.knopf || 'Weitergehen', dauer: .4, ohne: true, tun: weiter });
    if (s.art === 'schmelze' && !welt.schmelzbar?.(s.ort)) l.push({ p: ort(s.ort), text: s.knopf || 'Eis schmelzen', dauer: s.halten || 6, ort: s.ort, zug: true, art: s.griff, tun: () => { welt.bewege?.(s, s.ort, 1); weiter(); } });
    for (const f of K().funde || []) {
      const id = `${K().id}/${f.ort}`; if (h.funde.has(id)) continue;
      const p = ort(f.ort); if (p) l.push({ p, text: f.knopf, dauer: welt.hand ? 0 : .6, fund: true, ort: f.ort, art: f.griff, gib: f.gib || null, rolle: 'fund', tun: () => { h.funde.add(id); if (f.log) finden(f.log); geben(f.gib); speichern(); } });
    }
    return l.concat(...eigene);
  }
  /** Eigener Griff eines Raums: benutzen([x, y, z], 'Schießbahn einschalten', fn). Gibt eine Funktion zum Entfernen zurück.
   *  mehr: { ort: Name in raum.griffe, art: 'schalter', … } für die Handbewegung, { ohne: true } für keine */
  h.benutzen = (p, text, fn, dauer = 0, mehr) => { const g = { p, text, dauer, fund: true, tun: fn, ...mehr }; eigene.add(g); return () => eigene.delete(g); };

  h.takt = dt => {
    if (!h.laeuft || !s) return;
    h.zeit += dt; uhr += dt;
    if (s.art === 'szene') { if (anzeige.leer?.() !== false || uhr > REDEZEIT) szene(s); return; }
    if (frist && (frist -= dt) <= 0) { h.verloren(s.zuspaet || 'Die Station ist auseinandergebrochen.'); return; }

    // Wer im Kampf leergeschossen ist, bekommt alle 20 Sekunden ein Magazin, sonst käme man nicht weiter
    if (welt.vorrat && uhr > nachschub && welt.aliens?.anzahl() > 0) { const b = welt.vorrat.bestand(); if ((b.schuss || 0) + (b.magazin || 0) < KNAPP) { geben({ munition: 12 }); nachschub = uhr + 20; } }

    // Ohne Gas bliebe man vor der Eiswand stehen: Wer keins mehr hat, bekommt eine Flasche
    if (s.art === 'schmelze' && uhr > nachschub) { const b = welt.vorrat?.bestand(); if (b?.brenner && (b.brennerMagazin || 0) + (b.brennerVorrat || 0) < 15) { geben({ gas: 80 }); nachschub = uhr + 15; } }

    // Ereignisse hängen am Weg, nicht an der Uhr: Wer einem Ort zum ersten Mal nahe kommt, löst sie aus
    (K().ereignisse || []).forEach((e, i) => {
      const id = `${K().id}#${i}`, p = !h.funde.has(id) && h.schritt >= (e.ab || 0) && h.schritt <= (e.bis ?? Infinity) && ort(e.ort);
      if (p && abstand(p) < (e.weite || 4)) { h.funde.add(id); wirken(e); }
    });

    // Kälte: Draußen kühlt man aus, an warmen Stellen wärmt man sich in wenigen Sekunden wieder auf
    const kalt = K().hub ? welt.kalt?.() || 0 : 1, frostet = K().kaelte || K().hub && 210;
    if (frostet) {
      const warm = K().hub && (kalt < .05 || welt.warm?.()) || [...(K().waerme || []).map(ort).filter(Boolean), ...(welt.punkte.waerme || [])].some(p => abstand(p.length === 2 ? [p[0], 0, p[1]] : p) < WARM);
      const vor = waerme; waerme = Math.max(0, Math.min(1, waerme + (warm ? dt / 6 : -dt * kalt / frostet)));
      if (vor >= .3 && waerme < .3) anzeige.meldung('Du frierst. Such eine warme Stelle.');
      anzeige.frost?.(Math.max(0, 1 - waerme / .45)); if (!waerme) welt.schaden?.(FROST * dt, 'Du bist erfroren.'); if (!h.laeuft) return;
    }

    // Sobald alles still ist, kommt man zu Atem
    if (welt.aliens) { const still = welt.aliens.anzahl() === 0; if (still && !leer) welt.heile?.(40); leer = still; }

    const l = griffe(), [bx, bz] = welt.blick(); let nah = null, wert = -Infinity;
    for (const g of l) {
      const d = abstand(g.p); if (d > (g.weit || REICHWEITE)) continue;
      const v = d < .35 ? 1 : ((g.p[0] - welt.ich.x) * bx + (g.p[2] - welt.ich.z) * bz) / d;
      if (v > .45 && v - d * .15 > wert) { nah = g; wert = v - d * .15; }
    }
    // Wer schon zugefasst hat, bleibt dabei, auch wenn sich der Blick dabei wendet
    if (halten > 0 && ziel) nah = l.find(g => g.text + g.p === ziel && abstand(g.p) < REICHWEITE + (welt.hand ? 2.6 : .5)) || nah;
    const schluessel = nah && nah.text + nah.p; if (schluessel !== ziel) { if (greift && greift.s === s) welt.bewege?.(s, greift.ort, 0); greift = vonselbst = null; halten = 0; ziel = schluessel; }
    // Kurze Handgriffe ohne eigene Dauer laufen nach einem Druck von selbst zu Ende. Losgehen bricht sie ab
    const hand = nah && !nah.ohne && welt.hand || null, kurz = !!hand && !nah.dauer, dauer = kurz ? hand.dauer(nah) : nah?.dauer || 0;
    if (kurz && h.druck && !vonselbst) { vonselbst = ziel; wollte = true; } if (vonselbst && welt.ich.will && !wollte) vonselbst = null; wollte = !!welt.ich.will;
    const druck = kurz ? !!vonselbst : h.nutzen || h.druck; h.druck = false;
    if (nah && druck) halten += dt; else halten = Math.max(0, halten - dt * 3);
    if (nah && dauer && (halten > 0 || greift)) { let k = Math.min(.999, halten / dauer); if (hand && halten > 0) k = hand.zeige({ ...nah, dauer }, k, !!druck); if (nah.zug) { greift = halten > 0 ? { s, ort: nah.ort } : null; welt.bewege?.(s, nah.ort, k); } }
    anzeige.griff(nah && { text: nah.text, anteil: dauer ? Math.min(1, halten / dauer) : 0 });

    const marken = l.filter(g => !g.fund).map(g => g.p);
    if (/geh|peile/.test(s.art) || s.art === 'schmelze' && welt.schmelzbar?.(s.ort)) marken.push(ort(s.ort));
    if (s.art === 'weg') marken.push(ort(s.orte[stelle])); if (s.art === 'frei') { const p = welt.verfolgter?.(); if (p) marken.push(p); }
    if (s.art === 'ausgang' && selbst && ort('ausgang')) marken.push(ort('ausgang'));
    h.ziele = marken; anzeige.marken(marken); anzeige.uhr(frist || (s.art === 'halte' ? Math.max(0, s.sekunden - uhr) : null), !!frist);

    if (nah && druck && halten >= dauer) { halten = 0; greift = vonselbst = null; h.nutzen = false; hand?.fertig(nah); nah.tun(); return; }
    if (s.art === 'wahl') { if (naechste && uhr > naechste && (anzeige.leer?.() !== false || uhr > REDEZEIT)) { naechste = 0; fragen(); } }
    else if (s.art === 'weg') {
      if (abstand(ort(s.orte[stelle])) < (s.weite || 2.5)) {
        const n = stelle; do stelle++; while (stelle < s.orte.length && !ort(s.orte[stelle]));
        wirken(s.je?.[n]); if (stelle >= s.orte.length) weiter(); else speichern();
      }
    } else if (s.art === 'peile') {
      // Am Funkpult stehen und sich drehen, bis das Signal klar ist, dann die Richtung halten
      if (abstand(ort(s.ort)) > REICHWEITE + .4) { halten = 0; anzeige.pegel?.(null); return; }
      const ab = Math.abs(Math.atan2(Math.sin(Math.atan2(bx, bz) - s.richtung[stelle]), Math.cos(Math.atan2(bx, bz) - s.richtung[stelle])));
      peilt = ab < PEILUNG ? peilt + dt : Math.max(0, peilt - dt * 2); anzeige.pegel?.(Math.max(0, 1 - ab / 1.6), Math.min(1, peilt / (s.halten || 3)));
      if (peilt >= (s.halten || 3)) { peilt = 0; const n = stelle++; wirken(s.je?.[n]); if (stelle >= s.richtung.length) weiter(); else anzeige.meldung(`${stelle} von ${s.richtung.length}`); }
    } else if (s.art === 'geh') { if (abstand(ort(s.ort)) < (s.weite || 1.7)) weiter(); }
    else if (s.art === 'kampf') {
      if (uhr < naechste || welt.aliens.anzahl() > 0) return;
      if (welle < s.wellen.length) { erscheinen(s.wellen[welle++]); naechste = uhr + 1.5; speichern(); } else weiter();
    } else if (s.art === 'halte') {
      if (welle < s.wellen.length && uhr >= welle * s.alle) { erscheinen(s.wellen[welle++]); speichern(); }
      if (uhr >= s.sekunden) weiter();
    }
  };

  h.melde = name => { if (h.laeuft && (s?.art === 'signal' && s.name === name || s?.art === 'schmelze' && 'geschmolzen/' + s.ort === name)) weiter(); else gemeldet.add(name); };
  h.verloren = grund => { if (!h.laeuft) return; h.laeuft = false; h.nutzen = false; pech++; welt.schone?.(Math.max(.4, 1 - pech * .15)); anzeige.stille(); anzeige.verloren(grund || 'Es hat dich gehört.'); };
  /** Der Spieler ist durch eine Tür in einen anderen Raum gegangen */
  h.angekommen = raum => { if (h.laeuft && s?.art === 'ausgang' && kapitel[folge()]?.raum === raum) weiter(); };
  h.neu = (kap = Math.max(0, kapitel.findIndex((k, i) => gibtEs(i)))) => { h.logs = []; h.fertig = []; h.unterbrochen = {}; h.funde.clear(); gemeldet.clear(); h.zeit = 0;  anzeige.stille(); anzeige.archiv([]); return betreten(kap, 0); };
  h.laden = () => {
    const d = h.stand(); if (!d) return h.neu();
    h.logs = d.logs.filter(id => LOGS[id]); h.funde = new Set(d.funde); h.zeit = d.zeit; h.fertig = (d.fertig || FRUEHER[d.kapitel] || []).filter(id => EINSAETZE.some(e => e.id === id)); h.unterbrochen = { ...d.unterbrochen };
    // Wer in einer älteren Fassung schon auf der Startrampe stand, muss erst die übrigen Schildwerke ausschalten
    if (!d.fertig && d.kapitel === 'heim' && HUB >= 0) { d.kap = HUB; d.schritt = 0; d.welle = d.stelle = 0; } anzeige.stille(); anzeige.archiv(h.logs);
    if (d.vorrat && welt.vorrat) { welt.vorrat.setzen(d.vorrat); if ((d.vorrat.schuss || 0) < NOTVORRAT) welt.vorrat.sammeln(NOTVORRAT - (d.vorrat.schuss || 0), 0); }
    return betreten(d.kap, d.schritt, d.welle || 0, d.stelle || 0, kapitel[d.kap].hub ? { laden: true } : null);
  };
  return h;
}
