// s17_passagier: Nachts im Wrack der Lumen summt jemand. Lotse antwortet freundlich. 45 Sekunden, in Kapitel 16.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { Figur, raumstoff } from './leute.js';
import { kern } from './kapsel.js';
import { tafel } from './requisiten.js';
import { buehne } from './ort.js';

// Bühne: Boden des Laderaums, -z zeigt zur Tür am Ende. In der Ecke rechts neben der Tür hockt etwas
const E = { ort: 'raum', buehne: true }, v = new T.Vector3(), ECKE = [.10, -.95], STILL = 26.6, RUECKEN = Math.PI / 2 + .30;
const MELODIE = [[0, 392], [.55, 440], [1.1, 392], [1.65, 329.6], [2.75, 349.2], [3.3, 392], [3.85, 349.2], [4.4, 293.7], [5.5, 329.6], [6.05, 349.2], [6.6, 329.6], [7.15, 261.6]];
function grund(f, { lampe = null, k = 10, winkel = .3, rot = 1 } = {}) {
  const t = f.t; allgemein.strom.value = .035 + .02 * +(Math.sin(t * 2.3) > .93); allgemein.flackern.value = .25 * rot; const redet = f.zeile?.startsWith('s17'); f.lotse.leuchte.value = .12 + .05 * Math.sin(t * 1.4) + (redet ? .3 + f.pegel * 1.5 : 0);
  const w = f.jaeger; if (w) {
    const p = f.b.a(ECKE[0], 0, ECKE[1]), still = t > STILL; if (!f.da) { f.da = true; w.setze(p[0], null, p[2], RUECKEN); } w.netz.visible = t < 30; w.vier = 1; w.drehung = RUECKEN + (still ? 0 : .05 * Math.sin(t * .95)); w.kipp = .10 + (still ? 0 : .07 * Math.sin(t * 1.9)); w.kiefer = still ? .25 * rampe(t, STILL + 1.4, STILL + 2.6) : .06; w.erregt = .8 * rampe(t, STILL + 1, STILL + 2.4);
    w.schau(v.set(...(t > STILL + .9 ? f.b.a(.1, 1.2, 1.4) : f.b.a(1.0, .8, -.62))).clone());
  }
  f.edda.gruppe.visible = f.tafel.brett.visible = false; if (lampe) f.scheinwerfer(f.b.a(...lampe[0]), f.b.a(...lampe[1]), [.86, .94, 1], k, winkel); else f.scheinwerfer(f.b.a(1.02, 1.15, -.55), f.b.a(.2, .5, -.9), [1, .45, .12], .25 + 2.2 * f.lotse.leuchte.value, 1.1);
}
export const s17 = {
  id: 's17_passagier', zeilen: [[7.4, 's17_1'], [13.4, 's17_2']],
  async vorbereiten(f) {
    if (f.spiel.raum.fassung !== 'nacht') f.spiel.melde('variante', 'nacht');
    const b = f.b = buehne(f, [0, -.16, -11.1], 0, { hoehe: .9 }), haut = f.haut = raumstoff(); f.lotse = kern(b.stoff); b.dazu(f.lotse.gruppe, 1.0, .80, -.62, -1.2); f.edda = new Figur('edda', 'steht', haut); f.edda.zeige(1); b.dazu(f.edda.gruppe, -.12, 0, 1.75, 0); f.tafel = tafel(b.stoff, ['NICHT ICH.']); f.tafel.hand.visible = false; f.tafel.schreiber.bis(1); f.edda.gruppe.add(f.tafel.brett); b.fertig();
    try { f.jaeger = await f.spiel.aliens?.darsteller?.('jaeger'); } catch (e) { console.info(e?.message); }
  },
  async ende(f) { allgemein.strom.value = 1; f.jaeger?.weg(); f.b?.weg(); },
  einstellungen: [
    // Nur Lotses Kontrollleuchte. Jemand summt.
    { ...E, dauer: 11.4, mm: 36, blende: .008, wackeln: .25, kam: [[0, [-.45, 1.32, .75], [.95, 1.0, -.62], { fokus: 1.95 }], [1, [.05, 1.18, .15], [.98, .98, -.62], { fokus: 1.2 }]], bild(f, t) { grund(f); f.schwarz = rampe(t, .6, 3.4); } },
    // Die Lampe wandert durch den Raum
    { ...E, dauer: 9.4, mm: 26, blende: .003, wackeln: .5, kam: [[0, [.45, 1.55, 1.9], [-.8, .9, -1.2], { fokus: 3 }], [.45, [.40, 1.55, 1.75], [-.35, 1.1, -2.6], { fokus: 4 }], [1, [.30, 1.52, 1.45], [.35, .95, -1.0], { fokus: 2.9 }]],
      bild(f, t) { const a = rampe(t, .4, 4), c = rampe(t, 4.6, 7.8); grund(f, { lampe: [[.55, 1.45, 1.9], [-1.0 + .5 * a + .84 * c, .85 + .35 * Math.sin(a * 3) - .20 * c, -1.0 - 1.0 * a + .75 * c]], k: 16, winkel: .22 }); } },
    // Es wiegt sich, mit dem Rücken zu uns. Dann hört es auf zu summen.
    { ...E, dauer: 9.2, mm: 30, blende: .009, wackeln: .5, kam: [[0, [.10, 1.15, 1.35], [.45, 1.12, -.95], { fokus: 2.9 }], [1, [.24, 1.0, .75], [.66, 1.22, -.95], { fokus: 2.2 }]], bild(f, t) { grund(f, { lampe: [[.55, 1.45, 1.5], [.48, 1.10, -.95]], k: 15, winkel: .38 }); f.stoss = .05 * rampe(t, 6, 8); f.schwarz = t > 8.9 ? 0 : 1; } },
    // Die echte Edda steht hinter ihm und zeigt in die Ecke
    { ...E, dauer: 7.6, mm: 32, blende: .008, wackeln: .5, kam: [[0, [.02, 1.50, .35], [-.10, 1.44, 1.75], { fokus: 1.3 }], [1, [.10, 1.46, .10], [-.10, 1.30, 1.75], { fokus: 1.6 }]],
      bild(f, t) { grund(f, { lampe: [[.6, 1.75, .2], [-.12, 1.3, 1.75]], k: 5.5, winkel: .55 }); const e = f.edda, b = f.tafel.brett, h = rampe(t, 2.2, 3.4), z = rampe(t, .1, 1.1), zit = .003 * Math.sin(t * 23); f.haut.userData.lid.value = t > 1.9 && t < 2.03 ? 1 : 0; e.gruppe.visible = true; e.gruppe.rotation.y = Math.PI; e.kopf.rotation.set(.02, .22 * Math.sin(rampe(t, 1, 2.2) * 3.14), 0, 'YXZ'); e.greife(1, v.set(-.30 + zit, 1.02 + .30 * z, .20 + .27 * z), { dreh: [-1.62, 0, 0], ellbogen: [-.9, -1, 0] }); b.visible = true; b.position.set(.10, .74 + .34 * h, .36); b.rotation.set(-.12, 0, .05); f.tafel.hell.value = .8; e.greife(0, v.set(.31, .70 + .34 * h, .34), { dreh: [-2.8, 0, 0] }); f.schwarz = rampe(t, 0, .12); } },
    // Dort hockt niemand mehr
    { ...E, dauer: 7.4, mm: 30, blende: .004, wackeln: .6, kam: [[0, [.26, 1.50, 1.05], [.34, .35, -1.3], { fokus: 3.1 }], [.55, [.28, 1.48, .85], [.34, .75, -1.3], { fokus: 3.0 }], [1, [.28, 1.44, .75], [.10, 2.3, -1.7], { fokus: 2.6 }]], bild(f, t) { const c = rampe(t, 4, 6.4); grund(f, { lampe: [[.55, 1.45, 1.5], [ECKE[0] + .12 * Math.sin(t * 1.7) - .35 * c, .5 + 1.7 * c, ECKE[1]]], k: 12, winkel: .24, rot: 2.4 }); f.schwarz = t > 6.9 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.strom(190, 'bandpass', 44, { laut: .09, ein: 3, weg: 1, q: .7, bis: 260 }); k.flaeche([36.7, 38.9], 40, { laut: .16, ein: 8, weg: 4, hell: [90, 160, 260, 140] }); }],
    ...[1.4, 9.6, 17.8].flatMap(a => MELODIE.map(([d, hz]) => [a + d, k => { k.flaeche([hz / 2, hz], .74, { laut: .055, ein: .09, weg: .3, hell: [500, 900, 500], art: 'triangle', schwebung: 9 }); }])).filter(([t]) => t < STILL),
    [STILL, k => k.schlag(.5, 34)], [27.4, k => k.herz(.5)], [28.2, k => k.herz(.55)], [29, k => k.herz(.6)], [29.7, k => { k.schlag(1.2, 42); k.stoss(900, 'bandpass', .3, .25, .3); k.cluster(880, 3, { laut: .05, spann: 6 }); }], [30.6, k => k.atem(true, .14)], [32, k => k.atem(false, .10)], [33, k => k.stoss(420, 'lowpass', .14, .1, .1)], [37.8, k => k.herz(.45)], [38.8, k => k.herz(.45)], [40.2, k => { for (let i = 0; i < 7; i++) setTimeout(() => k.stoss(2200 + i * 140, 'bandpass', .10, .05, .5, { q: 3, seite: -.4 + i * .12 }), i * 130); }], [42.2, k => k.reissen(.12, 1.6, 70)], [44.3, k => k.schlag(1.4, 30)],
  ],
};
