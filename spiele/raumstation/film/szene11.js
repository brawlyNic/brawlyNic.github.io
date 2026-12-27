// s11_ende: Flucht aus dem Hangar, Erebos verglüht, Stille, und ein letzter Satz an der Tafel. 120 Sekunden, Schluss des Spiels.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { COCKPIT, HANGAR, VORRAUM } from './draussen.js';
import { triebwerke } from './szene2.js';
import { wuerfeln } from './bau.js';

const v = new T.Vector3(), u = new T.Vector3(), O = new T.Vector3(0, 900, 0), C = (x, y, z) => [COCKPIT.x + x, COCKPIT.y + y, COCKPIT.z + z], R = (x, y, z) => [VORRAUM.x + x, VORRAUM.y + y, VORRAUM.z + z];
const nur = (f, ...an) => { const w = f.aussen; for (const k of ['station', 'lumen', 'truemmer']) w[k].visible = an.includes(k); w.cockpit.gruppe.visible = an.includes('cockpit'); w.vorraum.gruppe.visible = an.includes('vorraum'); w.tor.gruppe.visible = false; };
const L = { ort: 'draussen', nah: .5 };
function feuer(f, ort, richtung, alter, o = {}) { const m = f.aussen.feuer, a = m.userData; m.position.copy(ort); a.richtung.value.copy(richtung).normalize(); a.alter.value = alter; a.tempo.value = o.tempo ?? 30; a.dauer.value = o.dauer ?? 6; a.breite.value = o.breite ?? .5; a.gross.value = o.gross ?? 8; a.hell.value = o.hell ?? 1; }
// Eintritt in die Atmosphäre: Bruchstücke mit Feuerschweif, Flugrichtung schräg nach unten rechts
const z0 = wuerfeln(4711), STUECKE = Array.from({ length: 15 }, (_, i) => ({ ab: 7 + i * .62 + z0(0, .5), dx: z0(-1, .8), dy: z0(-1, .7), dz: z0(-1, 1), g: z0(.25, 1) })), FLUG = new T.Vector3(.86, -.36, -.12).normalize();
function eintritt(f, t) {
  const w = f.aussen; w.himmel(O.x + 33 * 40 + 60, O.y + 27 * 40 - 2240, O.z + 104 * 40 - 1780, 40); w.ring.visible = false; const heiss = rampe(t, 0, 8), s = w.station; s.position.set(-250 + t * 17, 985 - t * 8.2, -640 - t * 7); s.rotation.set(.3 + t * .03, .4, -.5 - t * .035); s.updateMatrixWorld(); w.licht.hitze.value.copy(FLUG).multiplyScalar(heiss * .8); s.visible = t < 15.5;
  const zer = rampe(t, 12, 16.5), k = 1 - zer * .8; u.copy(s.position).addScaledVector(FLUG, -330 - heiss * 260); v.copy(s.position).addScaledVector(FLUG, 40); w.streifen.an(v, u, 62 * k, 26, 1.9 * heiss * k, .52 * heiss * k, .10 * heiss * k); w.streifen.an(v, u.clone().addScaledVector(FLUG, 160), 34 * k, 10, 3.4 * heiss * k, 1.5 * heiss * k, .5 * heiss * k); w.lichter.an(v, 2.6 * heiss * k, 1.1 * heiss * k, .38 * heiss * k, 170);
  for (const p of STUECKE) { const a = t - p.ab; if (a <= 0) continue; const hell = p.g * Math.min(1, a * 2) * (1 - rampe(a, 5, 9 + p.g * 3)); if (hell <= .01) continue; v.copy(s.position).addScaledVector(FLUG, 20 + a * 9 * p.g).add(u.set(p.dx * a * 9, p.dy * a * 6 - a * a * .35, p.dz * a * 8)); u.copy(v).addScaledVector(FLUG, -(60 + 150 * p.g)); w.streifen.an(v, u, 7 + 9 * p.g, 2, 3 * hell, 1.05 * hell, .28 * hell); w.lichter.an(v, 5 * hell, 2.6 * hell, 1 * hell, 13 + 10 * p.g); }
}
function cockpit(f, hell = 1) { nur(f, 'cockpit'); const w = f.aussen, s = w.cockpit.schirm; s.pegel.value = f.pegel; s.ein.value = 1; const q = (.5 + f.pegel) * hell; w.lampe(0, C(-.02, .5, -.75), 2.4, .08 * q, .26 * q, .36 * q); w.lampe(1, C(.95, 1.15, -.5), 2.6, .6, .34, .16); w.cockpit.helm.position.set(0, -9, 0); }
const SCHREIB = [102.2, 111.2], VOR = 75.6;     // Sekunden: Edda schreibt; Beginn der ersten Einstellung im Vorraum
function vorraum(f, t) {
  const g = f.t, w = f.aussen, r = w.vorraum; nur(f, 'vorraum'); const gruen = rampe(g, 92.4, 92.7), auf = rampe(g, 95.4, 97.6); r.tuer(auf); r.brett.position.set(-.13, 1.02, .62); r.brett.rotation.set(-.42, .30, .05);
  const k = rampe(g, SCHREIB[0], SCHREIB[1]) * .15 + .85 * Math.max(0, Math.min(1, (g - SCHREIB[0]) / (SCHREIB[1] - SCHREIB[0]))), [x, y] = r.schreiber.bis(k), rein = rampe(g, 100.4, SCHREIB[0]), weg = rampe(g, SCHREIB[1] + .3, SCHREIB[1] + 1.6), zitter = Math.sin(g * 23) * .0008; r.hand.position.set((x - .5) * .41 + (1 - rein) * .3 + weg * .34 + zitter, (y - .5) * .205 - (1 - rein) * .22 - weg * .24, .006 + .05 * (1 - rein + weg)); r.hand.visible = rein > 0 && weg < 1;
  w.lampe(0, R(0, 2.45, -.4), 6, 1.9, 1.75, 1.5); w.lampe(1, R(.35, 1.9, 1.5), 2.6, .55, .42, .28); w.lampe(2, R(0, 2.3, -3.1), 3, .9 * (1 - gruen), .5 * (1 - gruen) + 1.6 * gruen, .1 + .5 * gruen); if (auf > 0) w.lampe(3, R(0, 1.6, -4.6), 3, .02, .05, .07); r.hell.value = .85; w.lichter.an(R(0, 2.22, -3.27), gruen ? .1 : 1.3, gruen ? 1.6 : .55, gruen ? .6 : .1, .10); void t;
}
const VR = { ort: 'draussen', nah: .05 };
export const s11 = {
  id: 's11_ende', zeilen: [[50.6, 's11_1'], [38.4, 's11_2'], [66.6, 's11_3'], [92.6, 's11_4']],
  einstellungen: [
    // Die Lumen schießt aus dem Hangar, hinter ihr das Feuer
    { ...L, dauer: 8.6, mm: 25, wackeln: .5, kam: [[0, [-122, 9, 30], [-84, 0, 0], {}], [.45, [-126, 7, 32], [-94, 1, 4], {}], [1, [-140, 4, 38], [-150, 3, 12], {}]],
      bild(f, t) { nur(f, 'station', 'lumen'); const w = f.aussen, a = Math.max(0, t - 1.4), x = -HANGAR + 8 - a * 7 - a * a * 1.15; w.lumen.position.set(x, .4 + a * .5, .4 + a * 1.3); w.lumen.rotation.set(0, 1.5708 + .06 * a * .3, .12 * Math.sin(a * 1.1)); w.lumen.updateMatrixWorld(); w.schatten(v.set(-92, 0, 5), 52); triebwerke(f, Math.min(1, .4 + a * .5), t); const b = t - 2.3; if (b > 0) { feuer(f, u.set(-HANGAR + 6, 0, 0), v.set(-1, .05, 0), b, { tempo: 26, breite: .42, gross: 7, dauer: 7 }); f.stoss = .9 * Math.exp(-b * 1.1) + .1; } const h = b > 0 ? Math.min(1, b * 3) * (.8 + .2 * Math.sin(t * 31)) : .05; w.lampe(0, [-HANGAR - 4, 1, 0], 70, 900 * h, 330 * h, 70 * h); f.schwarz = rampe(t, 0, .7); } },
    // Zurückblick: Explosionen laufen durch den Ring
    { ...L, dauer: 9, mm: 32, wackeln: .3, kam: [[0, [-262, 30, 128], [-120, 6, 40], {}], [1, [-292, 36, 140], [-110, 0, 40], {}]],
      bild(f, t) { nur(f, 'station', 'lumen', 'truemmer'); const w = f.aussen; w.himmel(500, -420, 300, 15); w.ring.visible = false; w.station.rotation.set(.1 + t * .008, 0, .28 + t * .012); w.station.updateMatrixWorld(); w.lumen.position.set(-190 - t * 10.5, 14 + t * 1.5, 74 + t * 4.6); w.lumen.rotation.set(.07, 2.0, .1 + .03 * Math.sin(t)); w.lumen.updateMatrixWorld(); w.schatten(t < 20 ? v.set(-60, 0, 30) : v, 110); triebwerke(f, 1, t);
        for (let i = 0; i < 9; i++) { const b = t - .4 - i * .82, a = 3.14 - i * .42; if (b < 0) continue; const h = Math.exp(-b * 1.1); v.set(Math.cos(a) * 68, (i % 3 - 1) * 2, Math.sin(a) * 68).applyMatrix4(w.station.matrixWorld); w.lichter.an(v, 9 * h, 3.6 * h, 1.1 * h, 9 + b * 9); w.lichter.an(v, 1.2 * Math.exp(-b * .3), .28 * Math.exp(-b * .3), .03, 16); } v.set(-68, 0, 0).applyMatrix4(w.station.matrixWorld); feuer(f, u.copy(v), v.clone().set(-1, .3, .2), t + 1, { tempo: 14, breite: .9, gross: 9, dauer: 9 }); } },
    // Lautlos: Erebos taucht in die Atmosphäre und zieht einen Feuerstreif
    { ...L, dauer: 28, mm: 35, nah: 1, wackeln: .08, kam: [[0, [-40, 950, 60], [-120, 905, -640], { rolle: .06 }], [.5, [0, 948, 40], [70, 858, -700], { rolle: .02 }], [1, [30, 950, 20], [230, 800, -740], { rolle: -.02 }]],
      bild(f, t) { nur(f, 'station'); eintritt(f, t); f.schwarz = rampe(t, 0, 1.4) * (1 - rampe(t, 26.2, 27.8)); } },
    // Kajas Rekorder läuft noch einmal
    { ...VR, dauer: 14, mm: 50, blende: .010, wackeln: .4, kam: [[0, C(-.34, .62, -.46), C(-.05, .31, -.96), {}], [1, C(-.06, .58, -.44), C(-.01, .31, -.96), {}]], bild(f, t) { cockpit(f); f.schwarz = rampe(t, .4, 2.4); } },
    // Leeres Cockpit, Sterne
    { ...L, dauer: VOR - 59.6, mm: 38, wackeln: .1, kam: [[0, [34, 912, 1236], [6, 901, 1190], {}], [1, [24, 908, 1226], [-6, 902, 1190], {}]],
      bild(f, t) { nur(f, 'lumen'); const w = f.aussen; w.himmel(-1450, 1900, -250, 8); w.lumen.position.set(2 - t * 1.2, 900, 1190 - t * .5); w.lumen.rotation.set(.02, 1.15, .05); w.lumen.updateMatrixWorld(); w.schatten(w.lumen.position, 13); triebwerke(f, .3, t); f.schwarz = rampe(t, 0, 1) * (1 - rampe(t, 14.6, 15.9)); } },
    // Im Vorraum: Ruhe
    { ...VR, dauer: 16.4, mm: 28, blende: .006, wackeln: .3, kam: [[0, R(.62, 1.62, 2.7), R(-.1, 1.12, -1.5), { fokus: 2.1 }], [1, R(.46, 1.52, 2.1), R(-.08, 1.12, -1.5), { fokus: 1.5 }]], bild(f, t) { vorraum(f, t); f.schwarz = rampe(t, .3, 3); } },
    // Die Innentür geht auf. Niemand steht da.
    { ...VR, dauer: 8, mm: 42, blende: .010, wackeln: .3, kam: [[0, R(.30, 1.45, 1.75), R(.02, 1.22, -3.4), { fokus: 5.2 }], [1, R(.27, 1.44, 1.55), R(.02, 1.22, -3.4), { fokus: 5 }]], bild(f, t) { vorraum(f, t); } },
    // Edda schreibt
    { ...VR, dauer: 20, mm: 40, blende: .010, wackeln: .3, kam: [[0, R(.10, 1.36, 1.16), R(-.11, 1.03, .62), { fokus: .62 }], [.62, R(.06, 1.32, 1.08), R(-.12, 1.03, .62), { fokus: .55 }], [1, R(.02, 1.29, 1.02), R(-.13, 1.025, .62), { fokus: .5 }]], bild(f, t) { vorraum(f, t); f.schwarz = t > 17.6 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.strom(80, 'lowpass', 17, { laut: .9, ein: .3, weg: 3, bis: 200 }); k.flaeche([55, 82.4, 110, 164.8], 18, { laut: .24, ein: .5, weg: 4, hell: [500, 1600, 900, 300] }); }], ...[.6, 1.2, 1.8, 2.4, 3, 3.6, 4.2, 4.8, 5.4, 6, 6.6, 7.2].map(t => [t, k => k.schlag(.45, 52)]),
    [1.4, k => k.strom(500, 'bandpass', 6, { laut: .22, ein: .2, weg: 3, bis: 1400 })], [2.3, k => { k.schlag(1.4, 30); k.strom(600, 'lowpass', 6, { laut: .6, ein: .05, weg: 5, bis: 120 }); }], ...[9, 9.8, 10.7, 11.5, 12.3, 13.1, 14, 14.8, 15.6].map((t, i) => [t, k => { k.schlag(.8 - i * .05, 36); k.stoss(700, 'lowpass', .3 - i * .02, 1.4, .8, { seite: i / 4 - 1 }); }]),
    [17.6, k => { k.flaeche([73.4, 110, 146.8, 220, 277.2], 30, { laut: .2, ein: 5, weg: 9, hell: [300, 900, 2000, 1200, 300] }); k.flaeche([440, 554.4, 659.3], 24, { laut: .035, ein: 9, weg: 9, hell: [500, 1900, 700], art: 'triangle' }); }], [29.8, k => k.flaeche([87.3, 130.8, 174.6, 261.6, 329.6], 17, { laut: .13, ein: 4, weg: 8, hell: [400, 1800, 400] })],
    [46.4, k => k.klick(.18)], [47, k => k.strom(2400, 'bandpass', 11, { laut: .018, ein: .4, weg: 1 })], [48, k => k.flaeche([110, 164.8, 220, 277.2], 24, { laut: .08, ein: 7, weg: 9, hell: [300, 900, 500], art: 'triangle' })], [57.6, k => k.klick(.18)], [66, k => k.piep(990, .03)],
    [75.6, k => { k.flaeche([55, 82.4], 40, { laut: .10, ein: 6, weg: 10, hell: [130, 240, 160] }); k.strom(210, 'lowpass', 43, { laut: .09, ein: 3, weg: .3 }); }], [80, k => k.atem(true, .05)], [81.8, k => k.atem(false, .05)], [86, k => k.metall(.04, 260, 4, .4)], [92.2, k => { k.piep(784, .06, .16); }], [92.4, k => k.piep(1047, .06, .3)],
    [95.4, k => k.strom(700, 'bandpass', 2.3, { laut: .09, ein: .1, weg: .3, q: 1.5, bis: 420 })], [97.6, k => { k.stoss(180, 'lowpass', .4, .4, .5); k.flaeche([36.7, 38.9, 41.2], 21, { laut: .3, ein: 9, weg: .3, hell: [110, 200, 420] }); }], ...Array.from({ length: 17 }, (_, i) => [102.4 + i * .53, k => k.stoss(3100 + (i * 737) % 1500, 'bandpass', .05, .16, .1, { q: 2.5 })]),
    [106, k => k.cluster(587, 11.2, { laut: .05, spann: 5, ziel: -1 })], ...[111, 112.2, 113.3, 114.3, 115.2, 116, 116.7].map(t => [t, k => k.herz(.4)]), [117.2, k => k.schlag(1.3, 30)],
  ],
};
