// Führt durch die offene Eiswelt: wo man herauskommt, was als Nächstes ansteht, was entdeckt ist, wie kalt es wird, und was man sieht, wenn ein Schildwerk ausfällt.
// Gespeichert wird im Merker 'welt': { x, z, blick, uhr, entdeckt, verfolgt, runde }
import * as T from '../three.min.js';
import { EINSAETZE, DANACH, WERKFUNK } from '../geschichte-welt.js';
import { ORTE, UMFANG } from './orte.js';
import { spanne, modulo, hoehe, piste } from './gelaende.js';
import { kompass } from './kompass.js';
import { rudel } from './leben.js';

const REIHE = ['hafen', 'werkstatt', 'bohrlager', 'wrack', 'kern', 'mine', 'kraftwerk', 'sternwarte', 'depot', 'bunker'], SEHEN = 85, sanft = k => k * k * (3 - 2 * k);

/** Richtung für ein abgestelltes Fahrzeug: flacher Weg hinaus, am liebsten zur Piste, nie auf ein Gebäude oder einen Hang zu */
function ausfahrt(raum, x, z) {
  let best = 1e9, dreh = 0;
  for (let i = 0; i < 24; i++) { const w = i * Math.PI / 12, dx = -Math.sin(w), dz = -Math.cos(w); let m = 0, h0 = hoehe(x, z), nah = 30;
    for (let d = 4; d <= 84; d += 4) { const px = x + dx * d, pz = z + dz * d, h1 = hoehe(px, pz); m += Math.max(0, Math.abs(h1 - h0) - .5) * 3; h0 = h1; if (d > 12) nah = Math.min(nah, piste(px, pz)); if (d < 60 && raum.kollision.some(k => k[6] !== false && Math.hypot(k[0] - px, k[1] - pz) < Math.max(k[2], k[3]) + 1.4)) m += 14 - d * .15; }
    m += nah * .4; if (m < best) { best = m; dreh = w; } }
  return dreh;
}

export function leitung(spiel) {
  const { ich, merker } = spiel; let h = null, hin = null, drin = false, uhr = 0, sicher = 0, alt = null, hatRudel = null; const zeiger = kompass(spiel);
  const lies = () => merker.lies('welt') || {}, da = () => spiel.raum?.name === 'welt' ? spiel.raum : null, offen = () => !!da() && !!h?.imHub() && h.laeuft;
  const entdeckt = () => lies().entdeckt || ['absturz', 'nyx1'];
  function merke(neu = {}) { const r = da(), s = { ...lies(), ...neu }; if (r) Object.assign(s, { x: +modulo(ich.x).toFixed(1), z: +modulo(ich.z).toFixed(1), blick: Math.round(ich.drehung * 180 / Math.PI) % 360, uhr: +r.uhr.toFixed(4) }); merker.setze('welt', s); }
  const weit = id => Math.hypot(spanne(ich.x, ORTE[id].x), spanne(ich.z, ORTE[id].z));
  /** Der Ort, der gerade verfolgt wird: selbst gewählt oder der nächste sinnvolle. Der Hafen ist gesperrt, bis alle fünf Werke aus sind, und hat dann Vorrang */
  function verfolgt() { const e = q => q && h.zustand(q) === 'offen' ? q : null, wahl = e(EINSAETZE.find(q => q.id === lies().verfolgt)); return wahl || REIHE.map(id => EINSAETZE.find(q => q.id === id)).find(e) || null; }
  function zeigeZiel() { const e = h?.imHub() && verfolgt(); if (e) h.text.ziel(e.art === 'flucht' ? 'Der Schild ist aus. Komm zum Weltraumhafen' : `Nächster Einsatz: ${ORTE[e.ort].name}`); }

  /** Am nächsten entdeckten Gebäude geht es nach einer Niederlage weiter */
  const zuflucht = () => entdeckt().filter(id => ORTE[id]).sort((a, b) => weit(a) - weit(b))[0] || 'absturz';
  async function stellen(id) { const r = da(); if (!r) return; if (spiel.fahrzeuge?.faehrt) spiel.fahrzeuge.absteigen(true); const p = await r.vorTuer(id); ich.betreten(r, p.ort, p.blick); alt = null; r.vorort(ich.x, ich.z); }

  function werkeStand(sofort, ohne) { const r = da(); if (!r) return; const aus = new Set(h.werke().filter(w => w !== ohne)); r.schild.stand(aus, sofort); r.haus.beiLaden(b => { const l = b.bau.beweglich?.schildlicht; if (l) l.visible = !aus.has(b.id); }); }

  /** Der Kern fliegt, die Säule reißt ab, eine Welle läuft über den Schild. Die Kamera steht dafür kurz neben dem Spieler in der Luft */
  function ausfall(werk) {
    return new Promise(fertig => {
      const r = da(), o = ORTE[werk]; if (!r) { fertig(); return; } const [wx, wz] = r.nah(o.x, o.z), m = r.mast(werk), a = Math.atan2(ich.x - m[0], ich.z - m[2]), weite = 62; let t = 0, los = false; const von = new T.Vector3(), ziel = new T.Vector3(), blitz = new T.PointLight('#9fe6ff', 0, 160, 1.4); blitz.position.set(m[0], m[1] + 3, m[2]); r.gruppe.add(blitz);
      spiel.kameraFuehrung = (dt, kam) => {
        t += dt; const k = sanft(Math.min(1, t / 7.5)), w = a + .5 - k * .34, x = m[0] + Math.sin(w) * (weite + k * 10), z = m[2] + Math.cos(w) * (weite + k * 10); von.set(x, Math.max(r.boden(x, z) + 3, o.y + 7 + k * 7), z); ziel.set(m[0], m[1] + 4 + k * k * 46, m[2]);
        const wumm = t > 1.5 ? Math.exp(-(t - 1.5) * 1.3) : 0, B = ich.bewegung; kam.position.copy(von); kam.position.x += Math.sin(t * 41) * wumm * .35 * B; kam.position.y += Math.sin(t * 53) * wumm * .3 * B; kam.lookAt(ziel); blitz.intensity = t < 1.5 ? t * t * 160 : wumm * 2200;
        if (!los && t > 1.5) { los = true; werkeStand(false); spiel.aliens?.ton?.spiele?.('explosion', new T.Vector3(...m), { laut: 2.6, weit: 60 }); spiel.klang?.stoss?.(70, 'lowpass', 1.2, .9, .01, 2.6); for (let i = 0; i < 3; i++) spiel.waffen?.funken?.(blitz.position); }
        if (t > 7.5) { spiel.kameraFuehrung = null; r.gruppe.remove(blitz); blitz.dispose(); spiel.blende(1, .5); fertig(); } else if (t > 7) spiel.post.blende = Math.max(0, 1 - (t - 7) / .5);
      };
    });
  }

  const l = {
    entdeckt, verfolgt, weit, get offen() { return offen(); },
    verbinden(handlung) {
      h = handlung; spiel.an('takt', dt => { if (spiel.laeuft) takt(dt); }); hatRudel = rudel(spiel, { offen, weit });
      spiel.an('verlassen', r => { if (r.name === 'welt') { drin = false; zeiger.aus(); alt = null; } }); spiel.an('pause', () => { if (offen()) merke(); });
    },
    // ---------- für ablauf.js ----------
    tuerort: id => da()?.haus.ort(id, 'tuer'),
    draussen(_, woher) {
      const e = woher?.von && EINSAETZE.find(q => q.id === woher.von);
      hin = e ? { bei: e.zurueck || e.ort } : woher?.laden ? da() && drin ? { bei: zuflucht() } : null : woher?.start ? { bei: 'absturz' } : da() ? { bei: zuflucht() } : null;
    },
    stand() { const s = lies(); return { ...'x' in s ? { x: s.x, z: s.z, blick: s.blick } : {}, uhr: s.uhr ?? .30, ...hin }; },
    async zurueck(_, woher) {
      const war = hin; hin = null; drin = true; const e = woher?.von && EINSAETZE.find(q => q.id === woher.von), neu = woher?.neu && e; if (woher?.laden && war?.bei) await stellen(war.bei); if (!da()) return;
      // Fahrzeuge aus erledigten Einsätzen gehören dem Spieler, auch wenn ein alter Stand geladen wird
      for (const q of EINSAETZE) if (q.gibt && h.zustand(q) === 'fertig' && !spiel.fahrzeuge?.hat(q.gibt)) { const r = da(); await r.haus.sofort(ORTE[q.ort].x, ORTE[q.ort].z).catch(() => {}); const p = r.haus.ort(q.ort, 'fahrzeug') || r.haus.ort(q.ort, 'tuer'); spiel.fahrzeuge?.geben(q.gibt, { x: p[0], z: p[2], drehung: ausfahrt(r, p[0], p[2]) }); spiel.melde('fahrzeugneu', q.gibt); if (!da()) return; r.haus.takt(ich.x, ich.z); }
      merke({ entdeckt: [...new Set([...entdeckt(), ...e ? [e.ort] : []])], ...neu && lies().verfolgt === e.id ? { verfolgt: null } : {} }); werkeStand(true, neu && e.werk); zeigeZiel();
      if (neu) { spiel.melde('einsatz', e.id); if (e.werk) { await new Promise(f => setTimeout(f, 700)); if (da()) await ausfall(e.werk); } if (!da()) return; h.text.funk(DANACH[e.id] || []); if (e.werk) h.text.funk(WERKFUNK[h.werke().length] || []); }
      else if (woher?.start) h.text.funk(DANACH.start);
    },
    verfolgter() { const e = h && verfolgt(); if (!e || !da()) return null; const o = ORTE[e.ort], p = o && l.tuerort(e.ort); return p || o && [...da().nah(o.x, o.z)].toSpliced(1, 0, o.y + 2); },
    /** 0 = mild, 1 = Sturm in der Nacht */
    kalt() { const r = da(); if (!r) return 0; const f = spiel.fahrzeuge?.faehrt; return Math.max(0, Math.max(0, r.sturm - .4) * 1.5 + (r.nacht || 0) * .3) * (f === 'jeep' ? 0 : f ? .7 : 1); },
    warm() { const r = da(); if (!r) return false; for (const id in ORTE) if (weit(id) < ORTE[id].platz + 4) return true; for (const a of ['motorrad', 'jeep']) { const o = spiel.fahrzeuge?.ort(a); if (o && Math.hypot(spanne(ich.x, o.x), spanne(ich.z, o.z)) < 4) return true; } return false; },
    // ---------- für Karte und Menü ----------
    verfolge(id) { merke({ verfolgt: id }); zeigeZiel(); },
    werke: () => h?.werke() || [], zustand: e => h ? h.zustand(e) : 'gesperrt', unterbrochen: id => !!h?.unterbrochen[id],
    kannReisen: id => offen() && entdeckt().includes(id) && weit(id) > ORTE[id].platz + 20 && !(spiel.aliens?.wesen || []).some(w => w.zustand === 'jagt' && Math.hypot(w.ort.x - ich.x, w.ort.z - ich.z) < 60),
    async reise(id) { if (!l.kannReisen(id)) return; ich.gesperrt = true; try { await spiel.blende(0, .5); const min = weit(id) / 20 / 60; spiel.aliens?.leeren(); await stellen(id); da().uhr = (da().uhr + min / 48) % 1; for (const a of ['motorrad', 'jeep']) if (spiel.fahrzeuge?.hat(a)) { const r = da(), p = r.haus.ort(id, 'fahrzeug') || r.freierPlatz(ich.x, ich.z, a === 'jeep' ? 9 : 6); if (a === (spiel.fahrzeuge.zuletzt || a)) await spiel.fahrzeuge.geben(a, { x: p[0], z: p[2] ?? p[1], drehung: ausfahrt(r, p[0], p[2] ?? p[1]) }); } merke(); spiel.melde('reise', id); } finally { await spiel.blende(1, .7); ich.gesperrt = false; } },
  };

  function takt(dt) {
    if (!offen() || spiel.kameraFuehrung) { zeiger.aus(); alt = null; return; }
    const e = verfolgt(); zeiger.takt(da(), { entdeckt: entdeckt(), ziel: e?.ort, wo: l.verfolgter(), einsaetze: EINSAETZE.map(q => ({ ort: q.ort, art: q.art, zustand: h.zustand(q) })) }); hatRudel(dt);
    if ((uhr += dt) > .5) {
      uhr = 0; for (const id in ORTE) if (!entdeckt().includes(id) && weit(id) < ORTE[id].platz + SEHEN) { merke({ entdeckt: [...entdeckt(), id] }); spiel.hinweis(`Entdeckt: ${ORTE[id].name}`, 4.5); spiel.klang.erledigt?.(); spiel.melde('entdeckt', id, entdeckt().length, Object.keys(ORTE).length); }
      // Einmal um den Planeten: Es zählt der Weg in eine Richtung, wer umkehrt, verliert ihn wieder
      if (alt) { const dx = ich.x - alt[0], dz = ich.z - alt[1]; if (Math.hypot(dx, dz) < 60) { const s = lies().runde || [0, 0], n = [s[0] + dx, s[1] + dz]; l.runde = n; if (Math.abs(n[0]) >= UMFANG || Math.abs(n[1]) >= UMFANG) { spiel.melde('umrundet'); n[0] = n[1] = 0; } merker.lies('welt') && (merker.lies('welt').runde = n); } } alt = [ich.x, ich.z];
    }
    if ((sicher += dt) > 10) { sicher = 0; if (!(spiel.aliens?.anzahl() > 0) && !spiel.leben?.tot) { merke(); h.sichern(); } }
  }
  return l;
}
