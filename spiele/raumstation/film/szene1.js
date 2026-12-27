// s01_funkspruch: Kajas zerhackter Funkspruch erreicht die Lumen. 45 Sekunden, vor dem Training.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { COCKPIT } from './draussen.js';
import { triebwerke } from './szene2.js';

const C = (x, y, z) => [COCKPIT.x + x, COCKPIT.y + y, COCKPIT.z + z];
const weg = new T.Vector3(0, 700, 2600);                       // Lumen treibt weit draußen
function innen(f, dreh, extra = 1) {
  const w = f.aussen, s = w.cockpit.schirm; w.cockpit.gruppe.visible = true; w.lumen.visible = false; w.station.visible = false; w.truemmer.visible = false; w.tor.gruppe.visible = false; s.pegel.value = f.pegel; s.ein.value = 1;
  w.cockpit.regler.children[0].rotation.y = dreh; const hell = .55 + f.pegel * 1.1;
  w.lampe(0, C(-.02, .5, -.75), 2.4, .07 * hell * extra, .26 * hell * extra, .36 * hell * extra); w.lampe(1, C(.95, 1.15, -.5), 2.6, .5 * extra, .27 * extra, .12 * extra); w.lampe(2, C(-1, 1.1, .4), 2.4, .06, .09, .13);
}
const S = { ort: 'draussen', nah: .05 };
export const s01 = {
  id: 's01_funkspruch',
  zeilen: [[2.2, 's01_1'], [5.4, 's01_2'], [10.2, 's01_3'], [15.2, 's01_4'], [21.2, 's01_5'], [27.4, 's01_6'], [34.2, 's01_7']],
  einstellungen: [
    // Schwarz, dann eine zitternde Tonspur
    { ...S, dauer: 8.6, mm: 50, blende: .010, wackeln: .5, kam: [[0, C(-.30, .60, -.50), C(-.05, .31, -.96), {}], [1, C(-.14, .60, -.44), C(-.02, .315, -.96), {}]],
      bild(f, t) { innen(f, 0, rampe(t, 2, 7) * .8); f.aussen.cockpit.helm.position.set(0, -9, 0); f.schwarz = rampe(t, 1.6, 3.4); } },
    // Handschuh dreht am Regler
    { ...S, dauer: 9.2, mm: 46, blende: .011, wackeln: .5, kam: [[0, C(.0, .47, -.22), C(.30, .225, -.62), { fokus: .50 }], [1, C(-.05, .41, -.27), C(.27, .235, -.64), { fokus: .47 }]],
      bild(f, t) { innen(f, .5 - .55 * rampe(t, .6, 2.2) - .35 * rampe(t, 3.6, 5) + .02 * Math.sin(t * 3)); f.aussen.cockpit.helm.position.set(0, -9, 0); } },
    // Die Lumen, winzig vor Sternen
    { ...S, dauer: 8.6, mm: 40, nah: .5, wackeln: .15, kam: [[0, [26, 706, 2646], [6, 701, 2600], {}], [1, [21, 704, 2640], [4, 701, 2600], {}]],
      bild(f, t) { const w = f.aussen; w.cockpit.gruppe.visible = w.station.visible = w.truemmer.visible = w.tor.gruppe.visible = false; w.lumen.visible = true; w.lumen.position.copy(weg).add(new T.Vector3(0, 0, -t * .5)); w.lumen.rotation.set(.03, -.5, .10 + t * .006); w.lumen.updateMatrixWorld(); w.schatten(w.lumen.position, 13); triebwerke(f, .25, t); } },
    // Über die Schulter: Nyx IV liegt voraus
    { ...S, dauer: 18.6, mm: 30, blende: .0055, wackeln: .5, weich: true, kam: [[0, C(-.36, 1.02, .78), C(.02, .84, -1.4), { fokus: 1.5 }], [1, C(.0, .96, -.42), C(.03, .90, -2.0), { fokus: 6 }]],
      bild(f, t) { innen(f, -.4 - .5 * rampe(t, 5.4, 6.2), 1 - .25 * rampe(t, 8, 12)); const h = f.aussen.cockpit.helm; h.position.set(.20, .80, -.05); f.aussen.himmel(COCKPIT.x + 60, COCKPIT.y + 128, COCKPIT.z - 700, 4.6); f.aussen.lampe(2, C(-.5, 1.3, -1.2), 2, .10, .2, .3); h.rotation.set(-.05 + .11 * rampe(t, 2, 5), .16 - .2 * rampe(t, 3, 6.5), .03); f.schwarz = 1 - rampe(t, 17, 18.5); f.titel = rampe(t, 11.2, 13.4) * (1 - rampe(t, 16.8, 18.2)); } },
  ],
  toene: [
    [.05, k => { k.strom(1500, 'bandpass', 17.8, { laut: .05, ein: 1.4, weg: .3, q: .5, bis: 2100 }); k.flaeche([36.7, 55, 73.4], 46, { laut: .26, ein: 7, weg: 7, hell: [140, 260, 420, 300, 160] }); }],
    [.6, k => k.atem(true, .09)], [2, k => k.atem(false, .07)], [4, k => k.atem(true, .08)], [6.6, k => k.atem(false, .07)], [9.2, k => k.klick(.12, .2)], [9.8, k => k.klick(.1, .2)], [12.3, k => k.klick(.12, .2)], [13, k => k.klick(.1, .2)], [13.6, k => k.atem(true, .08)],
    [8.6, k => k.flaeche([146.8, 220, 293.7], 13, { laut: .05, ein: 4, weg: 5, hell: [300, 900, 500], art: 'triangle' })], [17.8, k => { k.schlag(.55, 40); k.flaeche([73.4, 110, 164.8, 220], 12, { laut: .12, ein: 1.2, weg: 5, hell: [500, 1100, 300] }); }],
    [20.9, k => k.piep(990, .035)], [26.4, k => k.flaeche([73.4, 116.5, 174.6, 261.6], 19, { laut: .13, ein: 5, weg: 7, hell: [260, 800, 1300, 300] })], [27.1, k => k.piep(990, .035)], [31.9, k => k.klick(.14)], [32.5, k => k.atem(true, .08)], [33.9, k => k.piep(1320, .03)], [37.4, k => { k.schlag(.9, 37); k.cluster(293, 6, { laut: .03 }); }], [40.5, k => k.atem(false, .07)],
  ],
};
