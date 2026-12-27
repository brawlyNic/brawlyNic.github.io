// s06_gaerten: Das Tor geht auf, alles blüht. Dann werden die Wurzeln schwarz, und jemand geht durch die Beete wie ein Gärtner. 50 Sekunden, Beginn von Kapitel 5.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { einmal } from './szene3.js';

const v = new T.Vector3(), RAUM = { ort: 'raum' };
const tor = (f, k) => { const r = f.spiel.raum; for (const n of ['eingang_l', 'eingang_r']) { const b = r.beweglich[n]; if (b?.userData.schub) b.position.copy(b.userData.schub).multiplyScalar(k); } };
export const s06 = {
  id: 's06_gaerten', zeilen: [[14.2, 's06_1'], [34.4, 's06_2']],
  async vorbereiten(f) { f.gaertner = await f.spiel.aliens?.darsteller?.('jaeger'); },
  async ende(f) { tor(f, 0); f.gaertner?.weg(); },
  einstellungen: [
    // Das Tor öffnet sich
    { ...RAUM, dauer: 9, mm: 26, blende: .002, wackeln: .3, kam: [[0, [0, 1.5, 15.2], [0, 1.7, 6], { fokus: 9 }], [.45, [0, 1.55, 14.4], [0, 1.9, 4], { fokus: 11 }], [1, [0, 1.65, 12.0], [0, 2.6, 0], { fokus: 11 }]], bild(f, t) { tor(f, rampe(t, 1.6, 4.4)); f.schwarz = rampe(t, .3, 1.4); } },
    // Langsame Fahrt durch die Blüten
    { ...RAUM, dauer: 13, mm: 38, blende: .010, wackeln: .25, kam: [[0, [-6.6, 1.25, 7.4], [-3.4, 1.35, 3.2], { fokus: 1.7 }], [.5, [-6.2, 1.3, 5.8], [-2.4, 1.5, 1.6], { fokus: 2.4 }], [1, [-5.4, 1.35, 4.6], [0, 2.2, 0], { fokus: 6 }]], bild() {} },
    // Die Wurzeln werden schwarz
    { ...RAUM, dauer: 9.4, mm: 32, blende: .007, wackeln: .3, kam: [[0, [3.1, .42, 3.4], [.9, .34, .9], { fokus: 2.6 }], [.55, [2.7, .6, 3.2], [.3, 1.2, .2], { fokus: 3.4 }], [1, [2.5, .85, 3.3], [0, 3.0, 0], { fokus: 4 }]], bild(f, t) { allgemein.strom.value = 1 - .35 * rampe(t, 2, 8); } },
    // In den Ästen hängen Helme
    { ...RAUM, dauer: 8.4, mm: 48, blende: .009, wackeln: .3, kam: [[0, [5.3, 1.62, 3.5], [3.5, 1.72, 1.9], { fokus: 2.35 }], [.6, [5.0, 1.66, 3.2], [3.4, 1.74, 1.8], { fokus: 2.1 }], [1, [4.7, 1.7, 3.0], [2.6, 1.7, -2.4], { fokus: 6 }]], bild() { allgemein.strom.value = .65; } },
    // Er geht aufrecht durch das Beet und streicht über die Blätter
    { ...RAUM, dauer: 10.2, mm: 38, blende: .006, wackeln: .35, kam: [[0, [4.3, 1.25, -.6], [2.6, 1.5, -8.6], { fokus: 8 }], [1, [3.9, 1.3, -1.6], [.2, 1.65, -8.5], { fokus: 7.4 }]],
      bild(f, t) { allgemein.strom.value = .6; const j = f.gaertner; if (j) { einmal(f, 'geh', true, () => { j.vier = 0; j.setze(5.6, null, -8.7, -1.57); j.gehe(-1.8, -8.4, .74); }); const h = rampe(t, 7.4, 8); if (h > 0) { j.halt(); j.schau(v.set(3.9, 1.3, -1.6)); } j.neigen = 0; } f.schwarz = t > 9.5 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => k.strom(260, 'lowpass', 9, { laut: .16, ein: .5, weg: 3 })], [1.5, k => { k.metall(.3, 61, 3); k.strom(300, 'bandpass', 2.8, { laut: .22, ein: .1, weg: .4, q: 2, bis: 480 }); }], [3, k => { k.flaeche([110, 164.8, 220, 277.2, 329.6], 24, { laut: .13, ein: 4, weg: 8, hell: [500, 1900, 1400, 700], art: 'triangle' }); k.flaeche([55, 82.4], 22, { laut: .14, ein: 4, weg: 6, hell: [200, 500, 260] }); }],
    ...[6.2, 7.7, 9.6, 10.4, 12.3, 13.6, 16.9, 18.1, 19.5, 21, 23.4, 25.8].map((t, i) => [t, k => k.piep(1500 + (i * 613) % 900, .018, .05)]),
    [22, k => { k.flaeche([55, 58.3, 82.4], 28, { laut: .22, ein: 6, weg: 2, hell: [160, 420, 260, 600] }); k.cluster(415, 9, { laut: .035, spann: 5 }); }], [27.2, k => k.reissen(.06, 3, 60)], [31.6, k => { k.schlag(.8, 38); k.metall(.12, 147, 4); }], [33, k => k.metall(.06, 311, 4, .5)], [36.6, k => k.metall(.06, 277, 4, -.5)],
    [39.8, k => { k.schlag(.9, 34); k.cluster(622, 9.4, { laut: .05, spann: 6, ziel: 1 }); }], ...[40.6, 41.7, 42.8, 43.9, 45, 46].map((t, i) => [t, k => { k.stoss(420, 'lowpass', .16, .12, .4, { seite: .5 - i * .15 }); k.stoss(3600, 'bandpass', .03, .3, .3, { q: 1.4, seite: .4 - i * .15 }); }]), ...[41, 42.2, 43.4, 44.6, 45.8, 46.8].map(t => [t, k => k.herz(.4)]), [47.4, k => { for (let i = 0; i < 6; i++) k.stoss(2300, 'bandpass', .08, .03, .2, { q: 5 }); k.sog(1.8, .3); }], [49.3, k => k.schlag(1.4, 32)],
  ],
};
