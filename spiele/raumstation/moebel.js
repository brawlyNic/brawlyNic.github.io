// Fertige Möbel mit beweglichen Teilen, zur Laufzeit gebaut, für jeden Raum: Schubladenschrank, Spind, Truhe, Schaltkasten, Stellpult, Ventilrad.
// aufstellen() setzt eines in den Raum und meldet seinen Griff in raum.griffe an. Beispiele: SCHNITTSTELLEN.md, Abschnitt Handbewegungen.
import * as T from './three.min.js';
import { Bau } from './film/bau.js';
import { ding } from './dinge.js';
import { innenraum } from './raumteile.js';
import { raumstoff } from './film/leute.js';

const ORANGE = '#c8551c', DUNKEL = '#23292d', GRAU = '#6b767c', HELL = '#a9aca4', STAHL = '#8d9290', ROT = '#ff3a22', GRUEN = '#5dffa0';
const weich = k => k * k * (3 - 2 * k);
const marke = (eltern, x, y, z, achse = [1, 0, 0]) => { const m = new T.Object3D(); m.position.set(x, y, z); m.userData.achse = new T.Vector3(...achse); eltern.add(m); return m; };
const legen = (gruppe, stoff, inhalt, y = 0) => { for (const [name, x, dy, z, dreh = [0, 0, 0]] of inhalt || []) { const o = ding(name, stoff); o.position.set(x, y + dy, z); o.rotation.set(...dreh); gruppe.add(o); } };
const lampe = (x, y, z, r = .012) => { const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), new T.MeshBasicMaterial({ color: ROT })); m.material.color.multiplyScalar(2.2); m.position.set(x, y, z); return m; };
const lampeAn = (m, an) => { m.material.color.set(an ? GRUEN : ROT).multiplyScalar(2.2); };

/** Alle: x nach rechts, y nach oben, z zum Spieler, Rückseite an der Wand bei z = 0. Rückgabe: { gruppe, griff: Eigenschaften für raum.griffe, masse: [Breite, Tiefe, Höhe] } */
export const MOEBEL = {
  /** Schubladenschrank. offen: Nummer der Lade von oben, inhalt: [[Ding, x, y, z, Drehung], …] */
  schubladen(stoff, { b = .62, t = .56, hoehe = .98, zahl = 4, offen = 0, farbe = GRAU, inhalt = [['stoff', -.12, .06, -.05], ['munition', .14, .03, .06], ['dose', .05, .05, -.12, [0, 0, 1.57]]] } = {}) {
    const g = new T.Group(), a = new Bau(), hl = (hoehe - .10) / zahl; a.stil({ f: farbe, tafel: 0, rau: .55, met: .3 });
    a.kasten(-b / 2 + .01, hoehe / 2, t / 2, .02, hoehe, t, .004); a.kasten(b / 2 - .01, hoehe / 2, t / 2, .02, hoehe, t, .004); a.kasten(0, hoehe - .01, t / 2, b, .02, t + .01, .004); a.kasten(0, .03, t / 2 - .01, b - .02, .06, t - .04, .004); a.kasten(0, hoehe / 2, .01, b - .03, hoehe - .03, .015, 0); g.add(a.netz(stoff)); let lade = null, m = null;
    for (let i = 0; i < zahl; i++) {
      const y = hoehe - .02 - hl * (i + .5), l = new T.Group(), f = new Bau(); l.position.set(0, y, t); f.stil({ f: farbe, tafel: 0, rau: .5, met: .3 }); f.kasten(0, 0, .008, b - .045, hl - .012, .018, .004); f.stil({ f: DUNKEL, tafel: 0, rau: .4, met: .7 }); f.leitung([[-.09, .02, .015], [-.085, .02, .045], [.085, .02, .045], [.09, .02, .015]], .0075, 8); f.stil({ f: HELL, tafel: 0, rau: .8, met: 0 }); f.kasten(0, hl * .32, .018, .10, .03, .003, .001);
      if (i === offen) { const B = b - .07, H = hl * .72, D = t - .08; f.stil({ f: STAHL, tafel: 0, rau: .5, met: .6 }); for (const s of [-1, 1]) f.kasten(s * B / 2, -.02, -D / 2, .008, H, D, .001); f.kasten(0, -.02, -D, B, H, .008, .001); f.kasten(0, -.02 - H / 2, -D / 2, B, .008, D, .001); lade = l; m = marke(l, 0, .02, .045); legen(l, stoff, inhalt.map(([n, x, dy, z, d]) => [n, x, dy - .02 - H / 2, z - D / 2, d])); }
      l.add(f.netz(stoff)); g.add(l);
    }
    const y = lade.position.y, D = t - .08; return { gruppe: g, masse: [b, t, hoehe], griff: { art: 'schublade', ort: [0, y + .02, t + .045], marke: m, abstand: .6, hoeher: .48, stelle: k => { lade.position.z = t + weich(k) * D * .72; }, innen: { versatz: [0, -.03, D * .32], breite: b * .6, tief: .01 } } };
  },
  /** Schmaler Spind mit einer Tür */
  spind(stoff, { b = .5, t = .45, hoehe = 1.9, farbe = HELL, inhalt = [['stoff', -.05, .06, -.02], ['dose', .13, .05, -.05], ['munition', .02, .03, .06]] } = {}) {
    const g = new T.Group(), a = new Bau(), tuer = new T.Group(), f = new Bau(); a.stil({ f: GRAU, tafel: 0, rau: .55, met: .3 });
    for (const s of [-1, 1]) a.kasten(s * (b / 2 - .01), hoehe / 2, t / 2, .02, hoehe, t, .004); a.kasten(0, hoehe - .01, t / 2, b, .02, t, .004); a.kasten(0, .05, t / 2, b, .1, t, .004); a.kasten(0, hoehe / 2, .01, b, hoehe - .02, .015); for (const y of [.62, 1.12, 1.6]) a.kasten(0, y, t / 2 - .01, b - .04, .014, t - .04, .001); g.add(a.netz(stoff));
    tuer.position.set(-b / 2 + .012, hoehe / 2 + .04, t + .004); f.stil({ f: farbe, tafel: 0, rau: .55, met: .15 }); f.kasten(b / 2 - .012, 0, .010, b - .01, hoehe - .12, .02, .005); f.kasten(b / 2, -.3, .022, b * .7, hoehe * .36, .008, .003); f.stil({ f: DUNKEL, tafel: 0, rau: .6 }); for (let i = 0; i < 5; i++) f.kasten(b / 2, hoehe * .3 + i * .036, .021, b * .55, .012, .006, .001); f.stil({ f: ORANGE, tafel: 0, rau: .5 }); f.leitung([[b - .075, -.09, .018], [b - .075, -.085, .055], [b - .075, .085, .055], [b - .075, .09, .018]], .009, 8); tuer.add(f.netz(stoff)); g.add(tuer);
    const m = marke(tuer, b - .075, 0, .055, [0, 1, 0]); legen(g, stoff, inhalt.map(([n, x, dy, z, d]) => [n, x, 1.127 + dy, t / 2 + z, d]));
    return { gruppe: g, masse: [b, t, hoehe], griff: { art: 'klappe', ort: [b / 2 - .063, hoehe / 2 + .04, t + .059], marke: m, abstand: .72, seitlich: .12, stelle: k => { tuer.rotation.y = -1.95 * weich(k); }, innen: { versatz: [-b / 2 + .06, .22, -t * .45], breite: b * .6, tief: .0 } } };
  },
  /** Truhe mit Deckel, der nach hinten aufklappt */
  truhe(stoff, { b = .8, t = .5, hoehe = .46, farbe = '#59604a', inhalt = [['munition', -.18, .03, .04], ['stoff', .16, .05, -.04], ['dose', .02, .05, .08], ['zelle', 0, .04, -.12, [0, 0, 1.57]]] } = {}) {
    const g = new T.Group(), a = new Bau(), d = new T.Group(), f = new Bau(), H = hoehe - .06; a.stil({ f: farbe, tafel: 0, rau: .6, met: .15 }); for (const s of [-1, 1]) { a.kasten(s * (b / 2 - .012), H / 2, t / 2, .024, H, t, .005); a.kasten(0, H / 2, t / 2 + s * (t / 2 - .012), b, H, .024, .005); } a.kasten(0, .02, t / 2, b - .03, .03, t - .03, 0);
    a.stil({ f: DUNKEL, tafel: 0, rau: .5, met: .4 }); for (const x of [-1, 1]) for (const z of [0, 1]) a.kasten(x * (b / 2 - .03), H / 2, z * t + (z ? -.03 : .03), .07, H + .004, .07, .008); a.stil({ f: '#d8d3c0', tafel: 0, rau: .8 }); a.kasten(0, H * .45, t + .002, b * .4, H * .3, .003, .001); g.add(a.netz(stoff));
    d.position.set(0, H, .01); f.stil({ f: farbe, tafel: 0, rau: .6, met: .15 }); f.kasten(0, .03, t / 2 - .005, b + .008, .055, t + .008, .010); f.stil({ f: DUNKEL, tafel: 0, rau: .5, met: .4 }); for (const x of [-1, 1]) f.kasten(x * b * .33, .03, t / 2, .05, .062, t + .016, .006); f.leitung([[-.07, .02, t - .005], [-.065, .015, t + .03], [.065, .015, t + .03], [.07, .02, t - .005]], .008, 8); d.add(f.netz(stoff)); g.add(d); legen(g, stoff, inhalt.map(([n, x, dy, z, w]) => [n, x, .10 + dy, t / 2 + z, w]));
    const m = marke(d, 0, .015, t + .03); return { gruppe: g, masse: [b, t, hoehe], griff: { art: 'kiste', ort: [0, H + .015, t + .04], marke: m, abstand: .50, hoeher: .62, stelle: k => { d.rotation.x = -1.85 * weich(k); }, innen: { versatz: [0, -.13, -t * .55], breite: b * .6, tief: 0 } } };
  },
  /** Schaltkasten für die Wand, Mitte des Hebels im Ursprung. sicherung: mit Steckplatz statt Hebel */
  schaltkasten(stoff, { farbe = '#4d575d', sicherung = false } = {}) {
    const g = new T.Group(), a = new Bau(), l = lampe(.075, .125, .083); a.stil({ f: farbe, tafel: 0, rau: .5, met: .3 }); a.kasten(0, 0, .035, .25, .36, .07, .012); a.stil({ f: DUNKEL, tafel: 0, rau: .55, met: .3 }); a.kasten(0, 0, .073, .21, .32, .008, .003); a.stil({ f: '#c9a227', tafel: 0, rau: .7 }); a.kasten(-.03, .125, .079, .09, .02, .003, .001); a.stil({ f: STAHL, tafel: 0, rau: .35, met: .9 }); for (const x of [-1, 1]) for (const y of [-1, 1]) a.bei(x * .092, y * .147, .076, 1.571, 0, 0, q => q.dreh([[.007, 0], [.007, .004], [0, .005]], 6, false)); g.add(l);
    if (sicherung) {
      a.stil({ f: '#0b0d0f', tafel: 0, rau: .9, met: 0 }); a.kasten(0, -.02, .078, .07, .19, .006, .002); a.stil({ f: '#c98a4a', tafel: 0, rau: .3, met: .95 }); for (const y of [-1, 1]) for (const x of [-1, 1]) a.kasten(x * .013, -.02 + y * .062, .092, .006, .026, .028, .001); g.add(a.netz(stoff)); const s = ding('sicherung', stoff); s.position.set(0, -.02, .096); s.visible = false; g.add(s);
      return { gruppe: g, masse: null, griff: { art: 'einsetzen', ding: 'sicherung', ort: [0, -.02, .096], rein: [0, 0, .09], abstand: .46, liegt3: { dreh: [0, 0, 0] }, fasst: { finger: [-.15, .1, -1], flaeche: [-1, -.25, 0], haltung: 'zange', an: 'zange' }, stelle: (k) => { s.visible = k >= 1; lampeAn(l, k >= 1); } } };
    }
    a.stil({ f: '#0b0d0f', tafel: 0, rau: .9, met: 0 }); a.kasten(0, -.02, .078, .030, .20, .004, .001); g.add(a.netz(stoff)); const h = new T.Group(), f = new Bau(); h.position.set(0, -.02, .05); f.stil({ f: STAHL, tafel: 0, rau: .3, met: .95 }); f.rohr([0, 0, 0], [0, 0, .115], .008, 12); f.stil({ f: '#b32a16', tafel: 0, rau: .5, met: .1 }); f.bei(0, 0, .125, 0, 0, 1.571, q => q.dreh([[0, -.055], [.013, -.052], [.0145, 0], [.013, .052], [0, .055]], 18)); h.add(f.netz(stoff)); g.add(h); const m = marke(h, 0, 0, .125);
    return { gruppe: g, masse: null, griff: { art: 'hebel', ort: [0, .04, .16], marke: m, abstand: .48, finger: [0, .1, -1], stelle: k => { h.rotation.x = -.62 + 1.24 * weich(k); lampeAn(l, k > .85); } } };
  },
  /** Stehendes Pult mit Tasten und kleinem Schirm */
  pult(stoff, { b = .7, farbe = HELL } = {}) {
    const g = new T.Group(), a = new Bau(); a.stil({ f: farbe, tafel: 0, rau: .55, met: .15 }); a.kasten(0, .45, .16, b, .9, .28, .015); a.bei(0, .98, .22, .5, 0, 0, q => { q.kasten(0, 0, 0, b, .05, .42, .012); q.stil({ f: DUNKEL, tafel: 0, rau: .5 }); q.kasten(0, .026, .02, b - .06, .008, .34, .003); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const n = (i * 7 + j * 5) % 11; q.stil(n === 3 ? { f: '#7fe6ff', em: 1.6, tafel: 0 } : n === 7 ? { f: '#ffb04a', em: 1.6, tafel: 0 } : { f: n % 3 ? GRAU : HELL, tafel: 0, rau: .6 }); q.kasten((i - 3.5) * .062, .034, .06 + j * .048, .05, .014, .036, .004); } q.stil({ f: '#2f9fb8', em: .7, tafel: 0 }); q.kasten(0, .031, -.09, b * .55, .004, .10, .002); });
    g.add(a.netz(stoff)); return { gruppe: g, masse: [b, .4, 1.1], griff: { art: 'tippen', ort: [0, .985, .345], neigung: 1.07, breite: .34, hoehe: .1, abstand: .42, hoeher: .55, stelle() {} } };
  },
  /** Handrad an der Wand, Mitte im Ursprung */
  ventilrad(stoff, { radius = .2, umdrehung = 9, farbe = '#b32a16' } = {}) {
    const g = new T.Group(), a = new Bau(), r = new T.Group(), f = new Bau(); a.stil({ f: STAHL, tafel: 0, rau: .35, met: .9 }); a.rohr([0, 0, 0], [0, 0, .12], .022, 16); a.stil({ f: DUNKEL, tafel: 0, rau: .5, met: .4 }); a.bei(0, 0, 0, 1.571, 0, 0, q => q.dreh([[.075, 0], [.075, .02], [.045, .035], [.03, .05]], 24)); g.add(a.netz(stoff)); r.position.z = .12; f.stil({ f: farbe, tafel: 0, rau: .45, met: .2 }); f.bei(0, 0, 0, 1.571, 0, 0, q => q.reif(Array.from({ length: 10 }, (_, i) => [radius + Math.cos(i * .6283) * .0145, Math.sin(i * .6283) * .0145]), 44, true)); for (let i = 0; i < 4; i++) f.rohr([0, 0, 0], [Math.cos(i * 1.571) * radius, Math.sin(i * 1.571) * radius, 0], .009, 8); f.bei(0, 0, 0, 1.571, 0, 0, q => q.dreh([[0, -.02], [.034, -.018], [.034, .018], [.018, .03], [0, .03]], 18)); r.add(f.netz(stoff)); g.add(r);
    return { gruppe: g, masse: null, griff: { art: 'rad', ort: [0, 0, .12], marke: r, radius, umdrehung, abstand: .55, stelle: k => { r.rotation.z = -k * umdrehung; } } };
  },
};

/** Möbel in den Raum stellen und bedienbar machen.
 *  aufstellen(spiel, raum, 'schubladen', { name: 'schreibtisch', ort: [x, y, z], winkel, …Eigenschaften }). name = Ortsname aus raum.punkte und geschichte.js */
export function aufstellen(spiel, raum, art, { name, ort, winkel = 0, neigung = 0, sperrt = true, stoff = raumstoff(), griff: mehr, ...eigenschaften }) {
  const m = MOEBEL[art](stoff, eigenschaften), g = m.gruppe, c = Math.cos(winkel), s = Math.sin(winkel); g.position.set(...ort); g.rotation.set(-neigung, winkel, 0, 'YXZ'); raum.gruppe.add(g); g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.userData.fest = 'metall'; });
  if (m.masse && sperrt) { const [b, t] = m.masse; raum.kollision.push([ort[0] + s * t / 2, ort[2] + c * t / 2, b / 2, t / 2, winkel]); }
  const [x, y, z] = m.griff.ort, um = p => new T.Vector3(...p).applyQuaternion(g.quaternion).add(g.position).toArray(), e = { ...m.griff, ort: um([x, y, z]), winkel, ...(neigung && { neigung }), ...mehr }; if (name) { (raum.griffe ||= {})[name] = e; e.stelle?.(0, 0); }
  const lichtAus = spiel.beleuchte(g, { hoehe: .6 }); (raum.moebelAus ||= []).push(lichtAus); return { ...m, griff: e, lichtAus };
}
export { innenraum };
