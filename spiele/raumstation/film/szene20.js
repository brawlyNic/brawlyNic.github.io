// s20_koloss: Vor der Schiffshalle steht der Koloss vom Grat. Er hat nie einen Laut gegeben. 45 Sekunden, vor dem letzten Kampf.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { einmal } from './szene3.js';

const R = { ort: 'raum' }, v = new T.Vector3(), O = [1.2, 9.4], DREH = .12;      // er steht zwischen Rampe und Jona, Blick zu Jona (+z)
function steht(f, { maul = 0, erregt = 0, schreck = 0 } = {}) { const k = f.koloss, t = f.t; if (!k) return; if (!f.da) { f.da = true; k.setze(O[0], null, O[1], DREH); } k.drehung = DREH + .10 * schreck * Math.sin(t * 13); k.maul = maul; k.kiefer = Math.max(maul * .6, (f.zeile ? f.pegel : 0) * .9); k.erregt = erregt; k.klappe = .15 + .7 * erregt; k.schau(erregt > .3 || t > 6 ? v.set(1.6, 1.7, 17) : v.set(-8, .6, 18)); }
const kalt = (f, k = 40) => f.scheinwerfer([-3.6, 3.6, 15.4], [O[0], 1.9, O[1] + 1], [.62, .80, 1], k, .6);
export const s20 = {
  id: 's20_koloss', zeilen: [[23.4, 's20_1'], [31.6, 's20_2'], [36.2, 's20_3']],
  async vorbereiten(f) { try { f.koloss = await f.spiel.aliens?.darsteller?.('koloss_befallen'); } catch (e) { console.info(e?.message); } },
  async ende(f) { f.koloss?.weg(); },
  einstellungen: [
    // Er steht da und rührt sich nicht
    { ...R, dauer: 9.2, mm: 26, blende: .002, wackeln: .3, kam: [[0, [2.6, 1.5, 21.4], [.9, 2.4, 6], { fokus: 11 }], [1, [2.2, 1.6, 18.6], [1.0, 2.3, 6], { fokus: 9 }]], bild(f, t) { steht(f); f.scheinwerfer([-6.4, 5.2, 14.6], [O[0], 1.8, O[1]], [.80, .78, .95], 60, .5); f.schwarz = rampe(t, 0, 1.6); } },
    // Schwarzes Geflecht im Panzer
    { ...R, dauer: 8, mm: 44, blende: .007, wackeln: .35, kam: [[0, [-2.9, 2.0, 8.0], [.4, 2.0, 8.6], { fokus: 2.6 }], [1, [-2.5, 2.5, 10.9], [.7, 2.2, 10.3], { fokus: 2.6 }]], bild(f) { steht(f, { erregt: .15 }); f.scheinwerfer([-5.4, 4.6, 11.6], [O[0], 1.9, O[1]], [.70, .84, 1], 60, .6); } },
    // Es öffnet das Maul und erschrickt vor dem, was herauskommt
    { ...R, dauer: 13.8, mm: 36, blende: .006, wackeln: .4, kam: [[0, [-1.0, 1.35, 15.6], [1.35, 1.9, 11.0], { fokus: 4.6 }], [1, [.4, 1.2, 14.6], [1.4, 1.8, 11.2], { fokus: 3.4 }]], bild(f, t) { const s = rampe(t, 6, 6.3) * (1 - rampe(t, 7.4, 9)); steht(f, { maul: rampe(t, 2.6, 5.4), erregt: .2, schreck: s }); kalt(f); f.stoss = .25 * s; } },
    // Dann übernehmen die Stimmen
    { ...R, dauer: 14, mm: 50, blende: .008, wackeln: .6, kam: [[0, [2.6, 1.55, 15.4], [1.4, 1.85, 11.4], { fokus: 3.6 }], [1, [2.0, 1.45, 14.7], [1.4, 2.35, 11.6], { fokus: 2.7 }]], bild(f, t) { const a = rampe(t, 2, 9); steht(f, { maul: .55 + .35 * a, erregt: a }); kalt(f, 40 - 26 * a + 8 * Math.sin(f.t * 31) * a); einmal(f, 'bruellt', t > 11.2, () => f.koloss?.spiele('bruellen')); f.stoss = .1 * a + 1.3 * rampe(t, 11.4, 11.9); f.schwarz = t > 13.4 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.strom(260, 'bandpass', 44, { laut: .13, ein: 2, weg: 1, q: .7, bis: 380 }); k.flaeche([36.7, 55, 58.3], 30, { laut: .22, ein: 5, weg: 6, hell: [120, 300, 240, 480] }); }], [3, k => k.strom(70, 'lowpass', 3, { laut: .5, ein: 1.2, weg: 1.4, bis: 110 })], [7.6, k => k.strom(70, 'lowpass', 3, { laut: .5, ein: 1.2, weg: 1.4, bis: 110 })], [9.4, k => k.reissen(.08, 3, 44)], [12.6, k => k.reissen(.10, 3, 38)], ...[13, 14.4, 15.7, 17, 18.1, 19.2, 20.2].map(t => [t, k => k.herz(.45)]),
    [19.8, k => k.reissen(.18, 3, 52)], [22.6, k => { k.sog(1, .3); }], [23.3, k => { k.schlag(1, 32); k.cluster(311, 8, { laut: .06, spann: 7, ziel: 1 }); }], [31, k => { k.schlag(1.1, 30); k.flaeche([41.2, 43.7, 61.7, 87.3], 14, { laut: .28, ein: 5, weg: 1, hell: [160, 700, 2200] }); }], [36, k => k.schlag(1.2, 29)], [42.2, k => { k.schlag(1.8, 24); k.reissen(.5, 2.6, 40); k.strom(500, 'lowpass', 2.6, { laut: .8, ein: .05, weg: .6, bis: 160 }); }],
  ],
};
