// Verhalten der Tiere von Nyx IV. Anders als das Geflecht der Station sind sie stumm und taub für Schritte: Sie sehen Wärme.
// Deckung hilft, Stille nicht. Feuer und Explosionen blenden sie. Körper: planet-wesen.js, Einbau: aliens.js
import * as T from './three.min.js';
import './planet-wesen.js';
import { KAPITEL } from './geschichte.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), zf = (a, b) => a + Math.random() * (b - a), abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), klemme = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), HOCH = V(0, 1, 0);
// tier: sieht statt zu hören. sicht: Meter. taumel: Schaden bis zum Taumeln. stoss: wie stark Treffer den Körper reißen. feuer, schall, bolzen: Faktoren für die Waffen des Planeten
export const TIERE = {
  laeufer: { tier: true, leben: 90, radius: .42, gehen: 1.3, laufen: 6.6, wenden: 8, ohr: 0, sicht: 30, hoch: 1.05, stoss: .8, taumel: 55, lache: 1.7, stimme: 1.15, feuer: 1.3, schall: 1.1, tod: 'Du hast nur den gesehen, der vor dir stand.' },
  speier: { tier: true, leben: 160, radius: .60, gehen: 1.2, laufen: 2.7, wenden: 3.2, ohr: 0, sicht: 34, hoch: 1.75, stoss: .5, taumel: 75, lache: 2.2, stimme: .9, feuer: 1.2, schall: 1, tod: 'Die Kälte kam von innen.' },
  graeber: { tier: true, leben: 320, radius: .50, gehen: 2.4, laufen: 5.4, wenden: 6, ohr: 0, sicht: 40, hoch: 1.7, stoss: .35, taumel: 170, lache: 2.8, stimme: .75, feuer: .7, schall: 1.4, tod: 'Der Schnee hat sich unter dir geöffnet.' },
  koloss: { tier: true, gross: true, panzer: true, leben: 2600, radius: 1.25, gehen: 1.7, laufen: 9.5, wenden: 1.5, ohr: 0, sicht: 45, hoch: 2.2, stoss: .06, taumel: 1e9, lache: 6.5, stimme: .5, feuer: .8, schall: 1.2, tod: 'Es hat dich nicht einmal bemerkt.' },
  koloss_befallen: { tier: true, gross: true, panzer: true, leben: 3200, radius: 1.25, gehen: 1.8, laufen: 9.5, wenden: 1.6, ohr: 1.7, sicht: 10, hoch: 2.2, stoss: .06, taumel: 1e9, lache: 7, stimme: .48, feuer: 1.1, schall: 1.2, tod: 'Es sprach mit deiner Stimme weiter.' },
};
export const KERN_LEBEN = { koloss: 340, koloss_befallen: 420 };
/** Welche Tiere in einem Raum vorkommen, damit sie vor dem ersten Auftritt geladen sind */
export const tiereIn = raum => { const s = JSON.stringify(KAPITEL.filter(k => k.raum === raum)); return Object.keys(TIERE).filter(n => s.includes(`"${n}"`) || (n === 'laeufer' && s.includes('"koloss"'))); };

/** k: was aliens.js teilt (siehe dort) */
export function tiere(k) {
  const { spiel, ton, leben, fx, ich, da, spieler, kopf, weg, gehen, drehen, steh, sicht, treffen, spielerFeld, eigenesFeld, spaeter, imBild } = k, p1 = V(), p2 = V(), p3 = V(), p4 = V(), blick = V(), effekte = planetEffekte(k); let bremse = 0, reif = 0;
  const raum = () => spiel.raum, boden = (x, z) => raum().boden(x, z), zu = w => Math.atan2(spieler.x - w.ort.x, spieler.z - w.ort.z), laut = (n, w, o = {}) => ton.spiele(n, w.ort, { hoehe: w.W.stimme, ...o });
  const grund = (x, z) => raum().untergrund?.(x, z) || 'schnee', weichDort = (x, z) => grund(x, z) === 'schnee', angreifer = () => da.reduce((n, w) => n + (!w.tot && (w.art === 'laeufer') && w.plan === 'angriff'), 0);
  const abkuehlen = (menge, dauer) => { bremse = Math.max(bremse, dauer); reif = Math.min(1, reif + menge); };
  function stossen(von, kraft) { const d = Math.max(.3, abst(von, spieler)); ich.vx += (spieler.x - von.x) / d * kraft; ich.vz += (spieler.z - von.z) / d * kraft; }

  // ---------- Sehen ----------
  const wach = w => w.zustand === 'jagt' || w.zustand === 'springt' || w.zustand === 'taumelt';
  function sehen(w, dt) {
    const W = w.W, d = abst(w.ort, spieler), v = Math.hypot(ich.vx, ich.vz); w.blind = Math.max(0, (w.blind || 0) - dt); w.taub = w.taub || 0; w.siehtAb = (w.siehtAb ?? Math.random() * .15) - dt;
    if (w.siehtAb < 0) { w.siehtAb = .14; let a = zu(w) - w.drehung; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); const weit = w.zustand === 'jagt' ? W.sicht * 1.2 : W.sicht, feld = w.zustand === 'jagt' ? 2.6 : w.zustand === 'schlaeft' ? 0 : 1.15; w.sieht = !leben.tot && !(w.blind > 0) && !(w.taub > 0) && d < weit && (a < feld || d < 2.4) && sicht(p1.copy(w.ort).setY(boden(w.ort.x, w.ort.z) + W.hoch), kopf); }
    if (w.sieht) { w.gehoert.copy(spieler); w.still = 0; if (!wach(w)) { w.wach += dt * (.28 + 1.5 * (1 - d / W.sicht)) * (v > 3 ? 1.6 : v > .4 ? 1.1 : .7) * (d < 7 ? 2 : 1); if (w.wach > .35) { w.schau(kopf); w.blickAb = 1.2; } if (w.wach >= 1) entdeckt(w); } } else if (!wach(w)) w.wach = Math.max(0, w.wach - dt * .14);
    w.still = (w.still || 0) + dt; return d;
  }
  function entdeckt(w) {
    if (w.tot || wach(w) || w.zustand === 'zieht') return; w.zustand = 'jagt'; w.wach = 1; w.hocke = 0; w.plan = null; w.ziel = null; w.F = null; w.angriffAb = Math.max(w.angriffAb, zf(.6, 1.4)); if (!w.akt && (w.drohtBis || 0) < spiel.zeit) { w.drohtBis = spiel.zeit + 20; w.lauf.set(0, 0, 0); drohen(w); }
    // Das Rudel folgt dem Ersten, ohne einen Laut
    if (w.art === 'laeufer') for (const o of da) if (o !== w && !o.tot && o.art === 'laeufer' && o.zustand !== 'jagt' && abst(o.ort, w.ort) < 18) spaeter(() => { if (!o.tot && !o.fort) { o.gehoert.copy(w.gehoert); o.drohtBis = spiel.zeit + 9; entdeckt(o); } }, zf(200, 900));
  }
  function drohen(w) { if (w.art === 'graeber' && w.unten) return; w.spiele('bruellen'); laut(w.W.gross ? 'dampf' : 'rasseln', w, { laut: w.W.gross ? 2 : 1, weit: w.W.gross ? 14 : 8 }); if (w.W.gross) { laut('stampf', w, { laut: 1.2, weit: 12 }); if (w.art === 'koloss_befallen') chor(w); } }
  const chor = w => { ton.spiele('chor', w.ort, { laut: 2.3, weit: 15, hall: 1.2 }); ton.spiele('schrei', w.ort, { laut: 1.4, weit: 15, hoehe: .5 }); };
  /** Schaden, Schüsse in Sicht oder ein Artgenosse verraten den Spieler */
  function wecken(w, ort, sicher) {
    if (w.tot || w.zustand === 'taumelt' || w.zustand === 'zieht' || w.zustand === 'springt') return; w.gehoert.copy(ort); w.still = 0; if (sicher) entdeckt(w); else if (w.zustand !== 'jagt') { w.zustand = 'sucht'; w.ziel = V().copy(ort); w.F = null; w.suchen = 0; w.hocke = 0; }
  }
  /** Schüsse: nur wer hinsieht, bemerkt sie. Der befallene Koloss hört wie das Geflecht */
  function laerm(w, ort, weite) { if (w.zustand === 'zieht' || w.taub > 0) return; const d = abst(w.ort, ort); if (w.W.ohr) { if (d < weite * w.W.ohr) wecken(w, ort, abst(ort, spieler) < 2.5); return; } if (weite >= 20 && d < 30 && sicht(p1.copy(w.ort).setY(w.ort.y + w.W.hoch), p2.copy(ort).setY(ort.y + .3))) wecken(w, ort, false); }
  /** Blitz und Hitze: blendet alle, die ihn sehen, und lockt die anderen an */
  function blitz(ort, weite = 15) {
    for (const w of da) { if (!w.W.tier || w.tot || w.zustand === 'zieht') continue; const d = abst(w.ort, ort); if (w.art === 'graeber' && w.unten) { if (d < 4.2) hochtreiben(w, 4.5); continue; } if (d < weite && sicht(p1.copy(w.ort).setY(w.ort.y + w.W.hoch), p2.copy(ort).setY(ort.y + .4))) { w.blind = Math.max(w.blind || 0, w.W.gross ? 1.6 : 3.6 * (1 - d / weite * .5)); w.sieht = false; w.gehoert.copy(ort); if (!w.W.gross && !w.akt) { w.spiele('taumeln'); w.lauf.multiplyScalar(.3); laut('zischen', w, { laut: .7 }); } } else if (d < weite * 2) wecken(w, ort, false); }
  }
  function gestoert(w, art) { if (w.art === 'graeber' && w.unten && !w.tot) hochtreiben(w, art === 'schall' ? 5.5 : 4); }

  // ---------- Gemeinsames Verhalten ohne Gegner ----------
  function ruhig(w, dt, d) {
    const W = w.W, G = weg(W.radius); if (w.blickAb < 0) w.schau(null); w.erregt += ((w.zustand === 'sucht' ? .45 : .1) - w.erregt) * dt * 2;
    if (w.zustand === 'schlaeft' || w.zustand === 'lauert') { steh(w, dt); w.hocke = w.zustand === 'schlaeft' ? 1 : .8; if (w.zustand === 'schlaeft' && d < 3.2 && Math.hypot(ich.vx, ich.vz) > .4) { w.wach += dt * .7; if (w.wach >= 1) { w.gehoert.copy(spieler); entdeckt(w); } } return; }
    w.hocke = 0; if (w.ziel && abst(w.ort, w.ziel) > 1 && w.fest < 3) { gehen(w, w.ziel, eigenesFeld(w, w.ziel), w.zustand === 'sucht' ? Math.min(W.laufen * .6, 3.4) : W.gehen, dt); return; }
    steh(w, dt); w.fest = 0; if (w.ziel) { w.ziel = null; w.ruht = zf(1.6, 4.2); if (!w.akt) w.spiele('wittern'); if (w.zustand === 'sucht' && (w.suchen = (w.suchen || 0) + 1) > 3) { w.zustand = w.jagtImmer ? 'jagt' : 'streift'; w.suchen = 0; if (w.jagtImmer) w.gehoert.copy(spieler); } }
    if ((w.ruht = (w.ruht || 0) - dt) > 0) return; const n = raum().punkte.wege; for (let i = 0; i < 9; i++) { const q = w.zustand === 'sucht' ? [w.gehoert.x + zf(-6, 6), w.gehoert.z + zf(-6, 6)] : n?.length ? n[Math.random() * n.length | 0] : [w.heimat.x + zf(-11, 11), w.heimat.z + zf(-11, 11)], c = G.offen(q[0], q[1]); if (c < 0) continue; G.ort(c, p1); if (w.art === 'graeber' && !weichDort(p1.x, p1.z)) continue; if (abst(p1, w.ort) > 2) { w.ziel = p1.clone(); w.F = null; break; } }
  }
  /** Freie Stelle auf einem Ring um den Spieler, die gut passt */
  function platz(w, r0, r1, wert) { const G = weg(w.W.radius), F = spielerFeld(w)(); let best = null, bw = -1e9; for (let i = 0; i < 14; i++) { const a = zf(0, 6.283), r = zf(r0, r1), x = spieler.x + Math.sin(a) * r, z = spieler.z + Math.cos(a) * r, c = G.zelle(x, z); if (G.zu[c] || F[c] === 65535 || Math.abs(G.ort(c, p3).x - x) > 1 || Math.abs(p3.z - z) > 1) continue; const s = wert(p3, r); if (s > bw) { bw = s; best = (best || V()).copy(p3); } } return best; }
  const angesehen = w => { spiel.kamera.getWorldDirection(blick); p4.copy(w.ort).setY(w.ort.y + w.W.hoch).sub(kopf); return p4.dot(blick) / p4.length() > .955; };
  function verloren(w, dt) { if (w.jagtImmer && w.still > 6) { w.gehoert.copy(spieler); w.still = 2; } if (w.still > 5 && !w.jagtImmer) { w.zustand = 'sucht'; w.ziel = w.gehoert.clone(); w.F = null; w.suchen = 0; return true; } return false; }

  // ---------- Läufer: umkreisen, von hinten kommen, verschwinden ----------
  function laeufer(w, dt, d) {
    const W = w.W, S = w.saat > 25 ? 1 : -1; w.schau(kopf); w.planUhr = (w.planUhr || 0) - dt; if (!w.plan) { w.plan = 'kreis'; w.planUhr = 0; w.ziel = null; }
    if (w.sieht && w.plan === 'kreis' && d < 15 && angesehen(w) && (w.satzAb || 0) < spiel.zeit) { w.satzAb = spiel.zeit + zf(1.1, 2.6); const a = zu(w) + S * (Math.random() < .7 ? 1 : -1) * 1.5, G = weg(W.radius); p1.set(w.ort.x + Math.sin(a) * 1.6, 0, w.ort.z + Math.cos(a) * 1.6); if (G.frei(w.ort.x, w.ort.z, p1.x, p1.z)) { w.spiele('satz'); w.lauf.set(Math.sin(a) * 7.2, 0, Math.cos(a) * 7.2); laut('schnee', w, { laut: .7 }); return; } }
    if (w.plan === 'angriff') {
      if (w.planUhr < 0 || (w.still > 2.5 && d > 4)) { w.plan = 'weg'; w.planUhr = 1.2; w.ziel = null; return; } const nah = Math.abs(w.ort.y - spieler.y) < 1.6;
      if (d < 1.95 && nah && w.sieht) { w.spiele('schlag'); laut('schnappen', w, { laut: 1.1 }); w.plan = 'weg'; w.planUhr = zf(1.5, 2.6); w.ziel = null; return; } if (d > 2.8 && d < 5.4 && w.sieht && nah && Math.abs(Math.sin(zu(w) - w.drehung)) < .4) { w.zustand = 'springt'; w.traf = false; w.sv = V(); w.spiele('sprung'); laut('zischen', w, { laut: 1.1 }); w.plan = 'weg'; w.planUhr = zf(1.8, 3); w.ziel = null; return; }
      const a = zu(w) + 1.57, q = Math.sin(w.zeit * 3.1 + w.saat) * klemme((d - 4) / 6) * 2; p4.set(spieler.x + Math.sin(a) * q, 0, spieler.z + Math.cos(a) * q); gehen(w, d > 6 && weg(W.radius).frei(w.ort.x, w.ort.z, p4.x, p4.z) ? p4 : spieler, spielerFeld(w), W.laufen * w.eile, dt); return;
    }
    if (w.plan === 'weg') { if (!w.ziel) { w.ziel = platz(w, 8, 13, (p, r) => abst(p, w.ort) * -.5 + r * .4 - (sicht(p1.copy(p).setY(boden(p.x, p.z) + 1), kopf) ? 3 : 0)); if (!w.ziel) { w.plan = 'kreis'; return; } } if (w.planUhr < 0 || abst(w.ort, w.ziel) < 1) { w.plan = 'kreis'; w.planUhr = 0; w.ziel = null; w.angriffAb = zf(.8, 2.4); return; } gehen(w, w.ziel, eigenesFeld(w, w.ziel), W.laufen, dt); return; }
    // Kreisen: am liebsten dort, wohin der Spieler gerade nicht schaut
    if (w.angriffAb < 0 && angreifer() < (da.filter(o => !o.tot && o.art === 'laeufer').length > 3 ? 2 : 1) && w.still < 1.5) { spiel.kamera.getWorldDirection(blick); const hinten = ((w.ort.x - spieler.x) * blick.x + (w.ort.z - spieler.z) * blick.z) / Math.max(d, .1); if (hinten < .35 || (w.geduld = (w.geduld || 0) + dt) > 2.6) { w.geduld = 0; w.plan = 'angriff'; w.planUhr = 5.5; laut('zischen', w, { laut: .5 }); return; } }
    if (!w.ziel || w.planUhr < 0 || abst(w.ort, w.ziel) < .9) { spiel.kamera.getWorldDirection(blick); w.planUhr = zf(1.6, 3); w.ziel = platz(w, 6.5, 10.5, p => -((p.x - spieler.x) * blick.x + (p.z - spieler.z) * blick.z) * .8 - abst(p, w.ort) * .45 - da.reduce((n, o) => n + (o !== w && !o.tot && o.ziel && abst(o.ziel, p) < 4 ? 4 : 0), 0)) || w.ziel; if (!w.ziel) { gehen(w, spieler, spielerFeld(w), W.laufen * .7, dt); return; } }
    gehen(w, w.ziel, eigenesFeld(w, w.ziel), abst(w.ort, w.ziel) > 3 ? W.laufen * .8 : 2.2, dt);
  }
  function springen(w, dt) {
    const t = w.akt?.name === 'sprung' ? w.akt.t : 9, t0 = .24, t1 = .72, q = klemme((t - t0) / (t1 - t0)); if (t < t0) { steh(w, dt); drehen(w, zu(w), dt, 1.6); w.sv.set(spieler.x + ich.vx * .25 - w.ort.x, 0, spieler.z + ich.vz * .25 - w.ort.z); const l = w.sv.length() || 1; w.sv.multiplyScalar(klemme(l - .3, 0, 6.2) / l / (t1 - t0)); return; }
    const b = boden(w.ort.x, w.ort.z), G = weg(w.W.radius); w.flug = q < 1; if (q < 1) { w.lauf.copy(w.sv); if (G.zu[G.zelle(w.ort.x + w.sv.x * dt * 2, w.ort.z + w.sv.z * dt * 2)]) w.sv.multiplyScalar(.2); w.ort.y = b + Math.sin(q * Math.PI) * .85; if (!w.traf && q > .4 && abst(w.ort, spieler) < 1.35) { w.traf = true; leben.schaden(20, w.ort, w.W.tod); stossen(w.ort, 7); ton.spiele('nass', w.ort, { laut: 1.1 }); laut('schnappen', w, { laut: 1.4 }); w.sv.multiplyScalar(.25); } } else { w.ort.y = b; w.lauf.multiplyScalar(.4); w.zustand = 'jagt'; for (const x of w.tritte) x.neu = true; laut('schnee', w, { laut: 1.2 }); }
  }

  // ---------- Speier: Abstand halten, in Bögen spucken ----------
  function speier(w, dt, d) {
    const W = w.W; w.schau(kopf); w.planUhr = (w.planUhr || 0) - dt; if (d < 2.7 && w.sieht && (w.trittAb || 0) < spiel.zeit) { w.trittAb = spiel.zeit + 2.4; w.spiele('schlag', { seite: Math.sin(zu(w) - w.drehung) > 0 ? 1 : -1 }); laut('zischen', w, { laut: .9 }); return; }
    if (w.sieht && w.angriffAb < 0 && d > 3.4 && d < 24 && w.sack > .4) { w.spiele('spucken'); w.angriffAb = zf(2.6, 4.2); laut('dampf', w, { laut: 1.1, weit: 9, hoehe: 1.3 }); return; }
    if (!w.ziel || w.planUhr < 0 || d < 4.5 && !w.flieht) { w.flieht = d < 4.5; w.planUhr = zf(3, 5.5); w.ziel = platz(w, 8.5, 14, (p, r) => (sicht(p1.copy(p).setY(boden(p.x, p.z) + W.hoch), kopf) ? 5 : 0) - abst(p, w.ort) * .6 - Math.abs(r - 11) * .3); if (d > 6) w.flieht = false; }
    if (w.ziel && abst(w.ort, w.ziel) > .9) { gehen(w, w.ziel, eigenesFeld(w, w.ziel), d < 6 ? W.laufen : w.sieht ? 1.6 : W.laufen, dt); if (w.sieht && d < 20) drehen(w, zu(w), dt, 1.1); } else { steh(w, dt); drehen(w, zu(w), dt); if (!w.sieht && w.still > 1.5) w.planUhr = Math.min(w.planUhr, .1); if (!w.ziel) gehen(w, spieler, spielerFeld(w), W.laufen, dt); }
  }

  // ---------- Gräber: Furche, Beben, Ausbruch ----------
  function hochtreiben(w, dauer) { w.plan = 'oben'; w.planUhr = dauer; w.auf = 1; w.lauf.set(0, 0, 0); effekte.ausbruch(w.ort, 1); laut('eis', w, { laut: 1.8, weit: 9 }); w.spiele('taumeln'); w.hieb = 2; }
  function graeber(w, dt, d) {
    const W = w.W; w.schau(kopf); w.planUhr = (w.planUhr || 0) - dt; if (!w.plan) { w.plan = 'unten'; w.auf = 0; }
    if (w.plan === 'unten') {
      w.auf = 0; if (w.aufIst > .3) { steh(w, dt); return; } furche(w, dt); const ziel = w.sieht || w.still < 3 ? p4.set(spieler.x + ich.vx * .35, 0, spieler.z + ich.vz * .35) : p4.copy(w.gehoert), dz = abst(w.ort, ziel);
      if (dz < 1.1 || (w.amRand > .5 && dz < 8)) { if (w.angriffAb < 0) { w.plan = 'warnt'; w.planUhr = 1.05; w.lauf.set(0, 0, 0); laut('wuehlen', w, { laut: 2, weit: 9 }); laut('eis', w, { laut: 1, weit: 8 }); return; } steh(w, dt); return; }
      const vx = w.ort.x, vz = w.ort.z; gehen(w, ziel, dz < 1.6 ? spielerFeld(w) : w.still < 3 ? spielerFeld(w) : eigenesFeld(w, w.gehoert), W.laufen, dt); const l = w.lauf.length() || 1; if (!weichDort(vx + w.lauf.x / l * .9, vz + w.lauf.z / l * .9)) { w.lauf.multiplyScalar(0); w.amRand = (w.amRand || 0) + dt; } else w.amRand = Math.max(0, (w.amRand || 0) - dt * 2);
      return;
    }
    if (w.plan === 'warnt') { steh(w, dt); effekte.huegel(w.ort, .35 + .75 * (1 - w.planUhr / 1.05), 1.1); if (Math.random() < dt * 24) effekte.schnee(p1.copy(w.ort).setY(boden(w.ort.x, w.ort.z)), 2, 1.4, .5); if (w.planUhr > 0) { if (w.planUhr > .55 && !(w.amRand > .5)) { w.lauf.set((spieler.x - w.ort.x) * 1.6, 0, (spieler.z - w.ort.z) * 1.6).clampLength(0, 1.5); } return; }
      w.plan = 'oben'; w.planUhr = zf(4.2, 5.6); w.auf = 1; w.amRand = 0; w.hieb = .55; w.lauf.set(0, 0, 0); w.drehung = zu(w); effekte.ausbruch(w.ort, 1); laut('stampf', w, { laut: 1.7, weit: 10, hoehe: 1.1 }); laut('eis', w, { laut: 1.6, weit: 9 }); laut('zischen', w, { laut: 1.4, weit: 8 }); spiel.waffen?.ruetteln?.(klemme(.9 - d / 9)); if (d < 1.45) { leben.schaden(26, w.ort, W.tod); stossen(w.ort, 13); } return; }
    // oben: verwundbar, schnappt nach allem in Reichweite
    steh(w, dt); w.auf = 1; drehen(w, zu(w), dt, .55); w.hieb -= dt; if (w.planUhr < 0) { w.plan = 'unten'; w.auf = 0; w.angriffAb = zf(1.6, 3.2); laut('wuehlen', w, { laut: 1.4 }); effekte.ausbruch(w.ort, .5); w.schau(null); return; }
    if (w.hieb < 0 && d < 3.1 && w.sieht) { w.hieb = zf(1.5, 2.1); w.spiele('schlag'); laut('rasseln', w, { laut: 1 }); }
  }
  function furche(w, dt) { w.grab = (w.grab || 0) + w.tempo * dt; if (w.grab > .42) { w.grab = 0; effekte.huegel(w.ort, zf(.26, .40), 2.6); if (Math.random() < .5) effekte.schnee(p1.copy(w.ort).setY(boden(w.ort.x, w.ort.z) + .1), 3, 1.2, .4); if (Math.random() < .35) laut('schnee', w, { laut: .9, hoehe: .6, weit: 7 }); } w.wuehlAb = (w.wuehlAb || 0) - dt; if (w.wuehlAb < 0 && w.tempo > .5) { w.wuehlAb = 1.3; laut('wuehlen', w, { laut: 1.1, weit: 8 }); } }

  // ---------- Koloss: Ansturm, Stampfer, Steine. Verwundbar, wenn er festsitzt ----------
  function koloss(w, dt, d) {
    const W = w.W, wut = w.kernLeben.filter(x => x <= 0).length, krank = w.art === 'koloss_befallen'; w.schau(kopf); w.klappe = 0; if (krank && (w.redeAb = (w.redeAb ?? 3) - dt) < 0) { w.redeAb = zf(3.2, 6.5) - wut; for (let i = 0; i < 3; i++) spaeter(() => !w.fort && !w.tot && ton.spiele('stimme', w.ort, { laut: .9, weit: 12, hoehe: zf(.55, 1.25), hall: 1.2 }), i * zf(120, 600)); }
    if (w.plan === 'sturm') {
      w.planUhr -= dt; w.stuermt = 1; if (w.planUhr > 2.1) { let a = zu(w) - Math.atan2(w.sv.x, w.sv.z); a = klemme(Math.atan2(Math.sin(a), Math.cos(a)), -1, 1) * dt * .55; w.sv.applyAxisAngle(HOCH, a); } w.lauf.lerp(p1.copy(w.sv).multiplyScalar(W.laufen * (1 + wut * .06)), 1 - Math.exp(-dt * 3.2)); drehen(w, Math.atan2(w.sv.x, w.sv.z), dt, 3);
      w.bebt = (w.bebt || 0) + w.tempo * dt; if (w.bebt > 2.6) { w.bebt = 0; laut('stampf', w, { laut: 2.1, weit: 14 }); spiel.waffen?.ruetteln?.(klemme(.55 - d / 30)); effekte.schnee(p1.copy(w.ort).setY(boden(w.ort.x, w.ort.z) + .2), 8, 2.4, .9); }
      if (!w.traf && d < 2.3) { w.traf = true; leben.schaden(44, w.ort, W.tod); stossen(w.ort, 26); laut('stampf', w, { laut: 2 }); spiel.waffen?.ruetteln?.(1); }
      const G = weg(W.radius), x = w.ort.x + w.sv.x * .9, z = w.ort.z + w.sv.z * .9, [x0, x1, z0, z1] = raum().grenzen, wand = x < x0 + 1 || x > x1 - 1 || z < z0 + 1 || z > z1 - 1 || G.zu[G.zelle(x, z)]; if (wand && w.tempo > 4) { w.plan = null; w.stuermt = 0; w.lauf.set(0, 0, 0); w.spiele('benommen', { dauer: 5.6 - wut * .5 }); w.angriffAb = zf(.6, 1.2); laut('stampf', w, { laut: 3, weit: 18, hoehe: .8 }); laut('eis', w, { laut: 2.4, weit: 16, hoehe: .7 }); laut('dampf', w, { laut: 2, weit: 14 }); spiel.waffen?.ruetteln?.(klemme(1.1 - d / 24)); p1.set(w.ort.x + w.sv.x * 2.4, w.ort.y + 1.6, w.ort.z + w.sv.z * 2.4); effekte.schnee(p1, 40, 5, 1.6); effekte.splitter(p1, 10); if (krank) chor(w); return; }
      if (w.planUhr < 0 || wand) { w.plan = null; w.stuermt = 0; w.spiele('benommen', { dauer: 2.6 }); w.angriffAb = zf(.8, 1.6); laut('dampf', w, { laut: 1.8, weit: 12 }); } return;
    }
    w.stuermt = 0; if (leben.tot) { steh(w, dt); return; }
    if (w.plan === 'abstand') { w.planUhr -= dt; if (w.planUhr > 0 && w.ziel && abst(w.ort, w.ziel) > 1.2) { gehen(w, w.ziel, eigenesFeld(w, w.ziel), 3.6, dt); stapfen(w, dt, d); return; } w.plan = null; w.ziel = null; w.angriffAb = 0; }
    drehenWenn(w, dt, d);
    if (w.angriffAb < 0 && w.still < 3) {
      const r = Math.random(), G = weg(W.radius), gerade = G.frei(w.ort.x, w.ort.z, spieler.x, spieler.z);
      if (wut > (w.gerufen || 0)) { w.gerufen = wut; w.spiele(krank ? 'rufen' : 'bruellen'); w.angriffAb = 3.6; if (krank) chor(w); laut('dampf', w, { laut: 2.4, weit: 16 }); spaeter(() => { if (!w.tot && !w.fort) nachschub(w, krank ? 'kriecher' : 'laeufer', 1 + wut); }, 1300); return; }
      // Steht der Spieler zu nah für einen Anlauf, holt es sich den Platz dafür
      if (d < 7 && (w.sturmAb || 0) < spiel.zeit && r < .45) { w.ziel = platz(w, 10, 15, (p, r) => (G.frei(p.x, p.z, spieler.x, spieler.z) ? 8 : 0) + r * .3 - abst(p, w.ort) * .4); if (w.ziel) { w.plan = 'abstand'; w.planUhr = 5; w.F = null; laut('dampf', w, { laut: 1.5, weit: 12, hoehe: .8 }); return; } }
      if (d < 4.6 && r < .75) { w.spiele('stampfer'); w.angriffAb = zf(3, 4.2) - wut * .4; laut('dampf', w, { laut: 1.6, weit: 12 }); return; } if (d < 4.4) { w.spiele('schlag', { seite: Math.sin(zu(w) - w.drehung) > 0 ? 1 : -1 }); w.angriffAb = zf(2.2, 3.4) - wut * .4; laut('dampf', w, { laut: 1.3, weit: 12, hoehe: .7 }); return; }
      if (d > 7 && gerade && w.sieht !== false && (w.sturmAb || 0) < spiel.zeit) { w.spiele('scharren'); w.sturmAb = spiel.zeit + zf(8, 12) - wut * 1.5; w.angriffAb = 9; laut('dampf', w, { laut: 2.2, weit: 16, hoehe: .8 }); laut('rasseln', w, { laut: 1.8, weit: 14 }); return; }
      if (d > 6) { w.spiele('werfen'); w.angriffAb = zf(3.6, 5) - wut * .5; laut('dampf', w, { laut: 1.4, weit: 12 }); return; }
    }
    if (d > 3.6) gehen(w, w.still < 3 ? spieler : w.gehoert, w.still < 3 ? spielerFeld(w) : eigenesFeld(w, w.gehoert), (d > 9 ? 2.9 : W.gehen) * (1 + wut * .12), dt); else steh(w, dt); stapfen(w, dt, d);
  }
  const drehenWenn = (w, dt, d) => { if (d < 5) drehen(w, zu(w), dt); };
  function stapfen(w, dt, d) { w.bebt = (w.bebt || 0) + w.tempo * dt; if (w.bebt > 1.35) { w.bebt = 0; laut('stampf', w, { laut: 1.2, weit: 13, hoehe: .62 }); spiel.waffen?.ruetteln?.(klemme(.22 - d / 90)); } }
  function nachschub(w, art, n) { const G = weg(.42); for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = zf(0, 6.283), r = zf(9, 15), c = G.offen(spieler.x + Math.sin(a) * r, spieler.z + Math.cos(a) * r, 3); if (c < 0) continue; G.ort(c, p1); if (abst(p1, spieler) < 6 || imBild(p1.setY(boden(p1.x, p1.z))) && j < 7) continue; spiel.aliens.neu(art, { x: p1.x, z: p1.z, zustand: 'jagt', decke: false }); break; } }
  /** Zieht am Spieler vorbei, ohne ihn zu beachten, und verschwindet. Zählt nicht als Gegner */
  function ziehen(w, dt, d) {
    w.zaehltNicht = true; if (!w.kurs) { const D = Math.max(abst(w.ort, spieler), 1), u = zu(w), ab = Math.asin(klemme(12 / D, 0, .97)), [x0, x1, z0, z1] = raum().grenzen, gut = s => { let n = 0; for (let i = 1; i < 14; i++) { const x = w.ort.x + Math.sin(u + s * ab) * i * 3, z = w.ort.z + Math.cos(u + s * ab) * i * 3; if (x < x0 || x > x1 || z < z0 || z > z1) break; if (!weg(w.W.radius).zu[weg(w.W.radius).zelle(x, z)]) n++; } return n; }, s = gut(1) >= gut(-1) ? 1 : -1; w.kurs = { a: u + s * ab, weit: D * 1.9 + 8, x: w.ort.x, z: w.ort.z, halt: 0, d: 1e9 }; w.drehung = w.kurs.a; }
    const c = w.kurs, fort = Math.hypot(w.ort.x - c.x, w.ort.z - c.z); drehen(w, c.a, dt); if (!c.halt && d > c.d) { c.halt = 1; w.spiele('bruellen'); laut('dampf', w, { laut: 2.4, weit: 20 }); if (w.art === 'koloss_befallen') chor(w); } c.d = d; w.schau(c.halt && fort < c.weit * .75 ? kopf : null);
    if (w.akt) steh(w, dt); else { w.lauf.lerp(p1.set(Math.sin(c.a) * 2.1, 0, Math.cos(c.a) * 2.1), 1 - Math.exp(-dt * 2)); stapfen(w, dt, d); } if (fort > c.weit || w.zeitZug > 60) { w.u.vergehen.value += dt / 2.5; if (w.u.vergehen.value > 1) k.entfernen(w); } w.zeitZug = (w.zeitZug || 0) + dt;
  }

  // ---------- Bewegungen, die etwas auslösen ----------
  function handlung(w, dt, d) {
    const a = w.akt; steh(w, dt); if (a.name === 'satz') { w.lauf.multiplyScalar(Math.exp(dt * 7)); return; }
    if (w.art === 'laeufer' && a.name === 'schlag') { drehen(w, zu(w), dt, a.t < .28 ? 1.2 : .15); if (!a.tat && a.t > .37) { a.tat = true; const h = treffen(w, 14, 2.2, 1); ton.spiele(h ? 'nass' : 'schnee', w.ort, { laut: 1 }); } }
    if (w.art === 'speier') { if (a.name !== 'taumeln') drehen(w, zu(w), dt, a.name === 'spucken' && a.t < .7 ? 1 : .3); if (a.name === 'spucken' && !a.tat && a.t > .86) { a.tat = true; laut('spucken', w, { laut: 1.5, weit: 10 }); w.knochenOrt('kopf', p1); p2.set(spieler.x + ich.vx * d / 15, spieler.y + .9, spieler.z + ich.vz * d / 15); p1.addScaledVector(p3.copy(p2).sub(p1).setY(0).normalize(), .4); effekte.wirf(p1, p2, { tempo: 14, streu: .25 + d * .02, art: 'schleim', von: w }); } if (a.name === 'schlag' && !a.tat && a.t > .5) { a.tat = true; if (treffen(w, 16, 2.7, 1.1)) { stossen(w.ort, 10); ton.spiele('nass', w.ort, { laut: 1 }); } } }
    if (w.art === 'graeber') { w.planUhr -= dt * .6; if (a.name === 'schlag') { drehen(w, zu(w), dt, a.t < .46 ? .9 : 0); if (!a.tat && a.t > .58) { a.tat = true; const h = treffen(w, 24, 2.9, .5); laut('schnappen', w, { laut: 1.8, hoehe: .6 }); if (h) { ton.spiele('nass', w.ort, { laut: 1.2 }); stossen(w.ort, 6); } } } }
    if (!w.W.gross) return; if (['schlag', 'stampfer', 'werfen', 'scharren'].includes(a.name)) drehen(w, zu(w), dt, a.t < .6 || a.name === 'scharren' ? 1.1 : .1);
    if (a.name === 'schlag' && !a.tat && a.t > .74) { a.tat = true; if (treffen(w, 30, 4.5, 1.15)) { stossen(w.ort, 18); laut('stampf', w, { laut: 1.6 }); } effekte.schnee(p1.copy(w.ort).setY(w.ort.y + .4), 14, 3.5, 1); }
    if (a.name === 'stampfer' && !a.tat && a.t > 1.1) { a.tat = true; p1.set(w.ort.x + Math.sin(w.drehung) * 1.4, 0, w.ort.z + Math.cos(w.drehung) * 1.4); p1.y = boden(p1.x, p1.z); effekte.ring(p1, 7); effekte.ausbruch(p1, 1.3); laut('stampf', w, { laut: 3, weit: 18, hoehe: .8 }); laut('eis', w, { laut: 1.8, weit: 14 }); const e = abst(p1, spieler); spiel.waffen?.ruetteln?.(klemme(1.2 - e / 14)); if (e < 6.4) { leben.schaden(36 * (1 - e / 9), p1, w.W.tod); stossen(p1, 15 * (1 - e / 8)); } }
    if (a.name === 'werfen' && !a.tat && a.t > .95) { a.tat = true; laut('stampf', w, { laut: 2.4, weit: 15 }); laut('eis', w, { laut: 2, weit: 14 }); const n = 3 + w.kernLeben.filter(x => x <= 0).length; p1.set(w.ort.x + Math.sin(w.drehung) * 2.4, w.ort.y + .8, w.ort.z + Math.cos(w.drehung) * 2.4); effekte.schnee(p1, 24, 4, 1.3); for (let i = 0; i < n; i++) { p2.set(spieler.x + ich.vx * .7 * (i / n) + (i ? zf(-2.6, 2.6) : 0), spieler.y + .5, spieler.z + ich.vz * .7 * (i / n) + (i ? zf(-2.6, 2.6) : 0)); effekte.wirf(p1, p2, { tempo: zf(12, 15), streu: .2, art: 'eis', von: w }); } }
    if (a.name === 'scharren' && a.t > 1.38 && !a.tat) { a.tat = true; w.plan = 'sturm'; w.planUhr = 3.4; w.traf = false; w.bebt = 0; w.sv = V(Math.sin(zu(w)), 0, Math.cos(zu(w))); } if (a.name === 'scharren' && Math.random() < dt * 20) effekte.schnee(p1.copy(w.ort).setY(w.ort.y + .1), 3, 2.6, .8);
  }

  function denken(w, dt) {
    w.uhr += dt; w.angriffAb -= dt; w.blickAb = (w.blickAb || 0) - dt; w.taub = Math.max(0, (w.taub || 0) - dt); const d = sehen(w, dt), b = boden(w.ort.x, w.ort.z); if (!w.flug) w.ort.y += (b - w.ort.y) * (1 - Math.exp(-dt * 12)); if (w.zustand === 'zieht') { ziehen(w, dt, d); return; }
    if (w.kippAb !== b && (w.W.gross || w.art === 'laeufer')) { const l = w.W.gross ? 1.3 : .5, s = Math.sin(w.drehung), c = Math.cos(w.drehung); w.kipp += (klemme(Math.atan2(boden(w.ort.x - s * l, w.ort.z - c * l) - boden(w.ort.x + s * l, w.ort.z + c * l), l * 2), -.3, .3) - w.kipp) * (1 - Math.exp(-dt * 6)); }
    if (w.zustand === 'springt') { springen(w, dt); return; } if (w.zustand === 'taumelt' && !w.akt) w.zustand = 'jagt'; if (w.akt && !(w.akt.name === 'wittern' && w.zustand === 'jagt')) { handlung(w, dt, d); return; } if (w.zustand === 'taumelt') return;
    // Geblendet, verwirrt oder brennend: weg vom Spieler, blind um sich schlagen
    if ((w.brand > 0 || w.taub > 0) && !w.W.gross && w.art !== 'graeber') { if (!w.ziel || w.angst !== true) { w.angst = true; w.ziel = platz(w, 9, 15, (p, r) => r - abst(p, w.ort) * .4); w.F = null; } if (w.ziel && abst(w.ort, w.ziel) > 1) gehen(w, w.ziel, eigenesFeld(w, w.ziel), w.W.laufen, dt); else { steh(w, dt); w.angst = false; } return; } if (w.angst) { w.angst = false; w.ziel = null; w.plan = null; }
    if (w.blind > 0 && !w.W.gross) { steh(w, dt); w.schau(null); if (d < 1.9 && w.angriffAb < 0 && w.art === 'laeufer') { w.spiele('schlag'); w.angriffAb = 1.6; } return; }
    if (w.zustand !== 'jagt') { if (w.art === 'graeber') { w.auf = 0; if (w.unten) furche(w, dt); } ruhig(w, dt, d); return; } w.erregt += (1 - w.erregt) * dt * 2.5; w.hocke = 0; if (leben.tot) { steh(w, dt); if (w.art === 'graeber') w.auf = 0; return; } if (verloren(w, dt)) return;
    (w.art === 'laeufer' ? laeufer : w.art === 'speier' ? speier : w.art === 'graeber' ? graeber : koloss)(w, dt, d);
  }
  /** Nach dem Tod: Der Kehlsack des Speiers platzt und trifft auch seine Nachbarn */
  function gestorben(w) { w.auf = 1; w.brand = 0; if (w.art === 'speier' && w.sack > .4) platzen(w); laut(w.W.gross ? 'dampf' : 'zischen', w, { laut: w.W.gross ? 2.6 : 1.2, weit: w.W.gross ? 18 : 7, hoehe: w.W.stimme * .7 }); if (w.W.gross) { for (const o of da) if (o !== w && !o.tot && ['laeufer', 'kriecher'].includes(o.art)) spaeter(() => !o.tot && !o.fort && k.sterben(o, V()), zf(600, 2600)); spaeter(() => { if (w.fort) return; laut('stampf', w, { laut: 3.2, weit: 20, hoehe: .6 }); effekte.ausbruch(w.ort, 1.6); spiel.waffen?.ruetteln?.(.6); }, 1900); if (w.art === 'koloss_befallen') chor(w); } }
  function platzen(w) { w.sack = 0; const o = w.knochenOrt('kern'); effekte.platsch(o, 2.6); laut('spucken', w, { laut: 2, weit: 11, hoehe: .7 }); ton.spiele('eis', o, { laut: 1.6 }); for (const q of [...da]) if (q !== w && !q.tot && q.W.tier && abst(q.ort, o) < 3) k.verletzen(q, 60 * (1 - abst(q.ort, o) / 4), 'rumpf', q.ort, p1.set(q.ort.x - o.x, 0, q.ort.z - o.z).normalize(), 'explosion'); const d = kopf.distanceTo(o); if (d < 3) { leben.schaden(18 * (1 - d / 3.6), o, w.W.tod); abkuehlen(.7, 2); } if (!w.tot) { w.leben -= 90; w.spiele('taumeln'); w.zustand = 'taumelt'; } }

  effekte.treffer = (g, ort) => { const d = Math.hypot(ort.x - kopf.x, (ort.y - kopf.y + .7) * .7, ort.z - kopf.z), r = g.art === 'eis' ? 1.7 : 1.45; ton.spiele(g.art === 'eis' ? 'eis' : 'nass', ort, { laut: 1.4, weit: 7, hoehe: g.art === 'eis' ? .9 : .8 }); if (d < r) { leben.schaden((g.art === 'eis' ? 24 : 17) * (1 - d / r * .55), ort, g.von?.W.tod); if (g.art === 'schleim') abkuehlen(.8, 2.6); else stossen(ort, 5); } };
  const rand = document.createElement('div'); rand.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,#bfeef500 42%,#a9dcea66 74%,#dff6fbd9 100%)'; spiel.hud.append(rand);
  return {
    denken, wecken, laerm, blitz, gestoert, gestorben, platzen, effekte, sehen,
    leeren() { bremse = reif = 0; ich.bremse = 1; effekte.leeren(); rand.style.opacity = 0; },
    takt(dt) { effekte.takt(dt); if (bremse > 0) bremse -= dt; ich.bremse = bremse > 0 ? .52 : 1; if (reif > 0) { reif = Math.max(0, reif - dt * (bremse > 0 ? .12 : .6)); rand.style.opacity = Math.min(1, reif * 1.1).toFixed(3); } },
  };
}

// ---------- Schnee, Eis und Schleim ----------
function planetEffekte({ spiel }) {
  const szene = spiel.szene, m = new T.Matrix4(), q = new T.Quaternion(), p = V(), s = V(), anker = new T.Object3D(), licht = new Float32Array(18), w1 = V(), w2 = V(); szene.add(anker);
  const klumpen = (r, rau, fein = 2) => { const g = new T.IcosahedronGeometry(r, fein), a = g.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const l = 1 + rau * (Math.sin(p.x / r * 5.1 + p.y / r * 3) * .5 + Math.sin(p.z / r * 7.3 - p.x / r * 4) * .5); a.setXYZ(i, p.x * l, p.y * l, p.z * l); } g.computeVertexNormals(); return g; };
  const reihe = (g, stoff, n) => { const o = new T.InstancedMesh(g, stoff, n); o.count = 0; o.frustumCulled = false; o.userData.ohneSpiegel = true; szene.add(o); return o; };
  const HN = 110, huegelNetz = reihe(klumpen(1, .16, 3), new T.MeshStandardMaterial({ color: '#dfe8ec', roughness: .92 }), HN), eisNetz = reihe(klumpen(.24, .28, 0), new T.MeshStandardMaterial({ color: '#8fb4c0', roughness: .16, flatShading: true }), 48), schleimNetz = reihe(klumpen(.13, .10), new T.MeshBasicMaterial({ color: new T.Color(.16, 1.7, 1.9) }), 24);
  for (const o of [huegelNetz, eisNetz]) spiel.beleuchte?.(o, { anker, hoehe: .6 });
  const ringNetz = new T.Mesh(new T.RingGeometry(.80, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#dff2f7', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); ringNetz.visible = false; ringNetz.userData.ohneSpiegel = true; szene.add(ringNetz);
  // Schneestaub und leuchtende Spritzer, Flugbahn rechnet die Grafikkarte
  const N = 700, geo = new T.BufferGeometry(), po = new Float32Array(N * 3), ve = new Float32Array(N * 3), ei = new Float32Array(N * 4).fill(-99), u = { zeit: spiel.allgemein.zeit, gr: spiel.allgemein.punkt, hell: { value: V(.5, .55, .6) } }; let pi = 0;
  geo.setAttribute('position', new T.BufferAttribute(po, 3)); geo.setAttribute('v0', new T.BufferAttribute(ve, 3)); geo.setAttribute('ei', new T.BufferAttribute(ei, 4));
  const staub = new T.Points(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 v0; attribute vec4 ei; uniform float zeit, gr; varying float vA, vG; void main(){ float t = zeit - ei.x, l = ei.z; vG = ei.w; vec3 p = position + v0 * (1. - exp(-t * 2.2)) / 2.2 + vec3(0., -1.6 - 2.4 * vG, 0.) * t * t * .6; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; float k = clamp(t / l, 0., 1.); gl_PointSize = clamp(gr * ei.y * mix(1. + k * 2.4, 1. - k * .5, vG) / max(-v.z, .1), 1.5, 260.); vA = step(0., t) * step(t, l) * (1. - k) * smoothstep(.15, .9, -v.z); }',
    fragmentShader: 'uniform vec3 hell; varying float vA, vG; void main(){ vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1. || vA < .01) discard; float r = exp(-d * 3.2) - .04; gl_FragColor = vec4(mix(hell, vec3(.16, 1.7, 1.9), vG), mix(.42, .95, vG) * r * vA); }' })); staub.frustumCulled = false; staub.renderOrder = 4; staub.userData.ohneSpiegel = true; szene.add(staub);
  const teil = (o, vx, vy, vz, gr, l, glut) => { const j = pi++ % N; po.set([o.x, o.y, o.z], j * 3); ve.set([vx, vy, vz], j * 3); ei.set([spiel.allgemein.zeit.value, gr, l, glut], j * 4); }, neu = () => { for (const a of ['position', 'v0', 'ei']) geo.attributes[a].needsUpdate = true; };
  const huegel = [], brocken = [], geworfen = []; let hi = 0, ringT = 9, ringR = 1;
  const fx = {
    treffer: null,
    schnee(o, n, kraft, gr = .6) { for (let i = 0; i < n; i++) { const a = zf(0, 6.283), r = zf(.2, 1) * kraft; teil(o, Math.cos(a) * r, zf(.3, 1.3) * kraft, Math.sin(a) * r, gr * zf(.25, .7), zf(.8, 2.1), 0); } neu(); },
    /** Buckel aus Schnee: hebt sich und sinkt wieder ein */
    huegel(o, r, dauer) { const nah = huegel.find(h => h.dauer === dauer && Math.hypot(h.x - o.x, h.z - o.z) < .3); if (nah) { nah.r = Math.max(nah.r, r); nah.t = Math.min(nah.t, .3); return; } huegel[hi++ % HN] = { x: o.x + zf(-.06, .06), z: o.z + zf(-.06, .06), r, t: 0, dauer, w: zf(0, 6.28) }; },
    ausbruch(o, k) { p.set(o.x, spiel.raum.boden(o.x, o.z) + .15, o.z); w1.copy(p); fx.schnee(w1, Math.round(38 * k), 4.6 * k, 1.1); fx.splitter(w1, Math.round(9 * k)); for (let i = 0; i < 9 * k; i++) { const a = i / 9 / k * 6.283 + zf(-.2, .2), r = zf(.55, .95) * k; fx.huegel(w2.set(o.x + Math.cos(a) * r, 0, o.z + Math.sin(a) * r), zf(.20, .36), 7 + i * .01); } },
    splitter(o, n) { for (let i = 0; i < n; i++) if (brocken.length < 40) { const a = zf(0, 6.283), r = zf(1, 3.6); brocken.push({ p: o.clone(), v: V(Math.cos(a) * r, zf(2, 6), Math.sin(a) * r), g: zf(.25, .8), w: zf(0, 6), d: zf(-9, 9), t: 0 }); } },
    ring(o, r) { ringT = 0; ringR = r; ringNetz.position.copy(o); ringNetz.position.y += .12; },
    platsch(o, k = 1) { for (let i = 0; i < 16 * k; i++) { const a = zf(0, 6.283), r = zf(.4, 3.2); teil(o, Math.cos(a) * r, zf(-.3, 3), Math.sin(a) * r, zf(.05, .15), zf(.4, 1), 1); } for (let i = 0; i < 6 * k; i++) teil(o, zf(-1, 1), zf(0, 1), zf(-1, 1), zf(.3, .6), zf(.8, 1.6), 0); neu(); },
    /** Wurf im Bogen von a nach b */
    wirf(a, b, { tempo, streu, art, von }) { if (geworfen.length > 20) return; const x = b.x - a.x + zf(-streu, streu), z = b.z - a.z + zf(-streu, streu), t = Math.max(.25, Math.hypot(x, z) / tempo); geworfen.push({ p: a.clone(), v: V(x / t, (b.y - a.y) / t + 4.5 * t, z / t), art, von, t: 0, w: zf(0, 6) }); },
    leeren() { huegel.length = brocken.length = geworfen.length = hi = 0; ringT = 9; ringNetz.visible = false; ei.fill(-99); geo.attributes.ei.needsUpdate = true; huegelNetz.count = eisNetz.count = schleimNetz.count = 0; },
    takt(dt) {
      const k = spiel.kamera.position, r = spiel.raum; anker.position.set(k.x, r.boden(k.x, k.z), k.z); anker.updateMatrixWorld(); r.probe(k.x, k.y, k.z, licht); u.hell.value.set(0, 0, 0); for (let i = 0; i < 6; i++) { u.hell.value.x += licht[i * 3] / 4; u.hell.value.y += licht[i * 3 + 1] / 4; u.hell.value.z += licht[i * 3 + 2] / 4; } u.hell.value.multiplyScalar(spiel.allgemein.strom.value * 2.6).clampScalar(.03, 1.6);
      let n = 0; for (const h of huegel) { if (!h || h.t > h.dauer) continue; h.t += dt; const e = Math.min(1, h.t / .16) * (1 - klemme((h.t - h.dauer * .55) / (h.dauer * .45))); if (e <= 0) continue; huegelNetz.setMatrixAt(n++, m.compose(p.set(h.x, r.boden(h.x, h.z) - h.r * (.62 - .34 * e), h.z), q.setFromAxisAngle(HOCH, h.w), s.set(h.r * 1.35, h.r * .62, h.r * 1.2))); } huegelNetz.count = n; if (n) huegelNetz.instanceMatrix.needsUpdate = true;
      n = 0; for (let i = brocken.length - 1; i >= 0; i--) { const b = brocken[i]; b.t += dt; if (b.t > 4) { brocken.splice(i, 1); continue; } const h = r.boden(b.p.x, b.p.z) + .05; if (b.p.y > h || b.v.y > 0) { b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt); b.w += b.d * dt; } else b.p.y = h; if (n < 48) eisNetz.setMatrixAt(n++, m.compose(b.p, q.setFromAxisAngle(s.set(.5, .6, .62).normalize(), b.w), s.setScalar(b.g * (1 - klemme((b.t - 3) / 1))))); }
      let l = 0; for (let i = geworfen.length - 1; i >= 0; i--) {
        const g = geworfen[i]; g.t += dt; w1.copy(g.p); g.v.y -= 9 * dt; g.p.addScaledVector(g.v, dt); w2.copy(g.p).sub(w1); const weit = w2.length(), t = weit > 1e-5 ? spiel.welt?.strahl?.(w1, w2.divideScalar(weit), weit + .1) : null, d = Math.hypot(g.p.x - spiel.ich.x, g.p.z - spiel.ich.z), y = g.p.y - (spiel.ich.hoehe || 0), hoch = r.boden(g.p.x, g.p.z);
        if (t || g.p.y < hoch + .08 || (d < .5 && y > 0 && y < 1.85) || g.t > 6) { if (t) g.p.copy(t.punkt).addScaledVector(t.normale, .06); if (g.art === 'eis') { fx.splitter(g.p, 5); fx.schnee(g.p, 12, 2.4, .8); } else fx.platsch(g.p, 1); fx.treffer?.(g, g.p); geworfen.splice(i, 1); continue; }
        if (g.art === 'eis') { if (n < 48) eisNetz.setMatrixAt(n++, m.compose(g.p, q.setFromAxisAngle(s.set(.5, .6, .62).normalize(), g.w + g.t * 7), s.setScalar(1.5))); } else { if (l < 24) schleimNetz.setMatrixAt(l++, m.compose(g.p, q.setFromUnitVectors(HOCH, w2), s.set(1, 1.5 + .2 * Math.sin(g.t * 40), 1))); if (Math.random() < dt * 50) { teil(g.p, zf(-.3, .3), zf(-.3, .3), zf(-.3, .3), zf(.05, .11), .5, 1); neu(); } }
      }
      eisNetz.count = n; if (n) eisNetz.instanceMatrix.needsUpdate = true; schleimNetz.count = l; if (l) schleimNetz.instanceMatrix.needsUpdate = true;
      ringT += dt; ringNetz.visible = ringT < .55; if (ringNetz.visible) { const e = ringT / .55; ringNetz.scale.setScalar(.5 + ringR * (1 - (1 - e) ** 2)); ringNetz.material.opacity = .55 * (1 - e); }
    },
  };
  return fx;
}
