// s10_chor: Der Hangar liegt still, dann bewegt sich die Wand. Die Brutmutter richtet sich auf, alle Stimmen werden zu einer. 50 Sekunden, vor dem letzten Kampf.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { einmal } from './szene3.js';

const v = new T.Vector3(), RAUM = { ort: 'raum' };
export const s10 = {
  id: 's10_chor', zeilen: [[11.4, 's10_1'], [24.4, 's10_2'], [36.6, 's10_3']],
  async vorbereiten(f) { const p = f.spiel.raum.punkte; f.nest = p.brutmutter || p.brut1 || [0, 0, 0]; f.mutter = await f.spiel.aliens?.darsteller?.('brutmutter'); },
  async ende(f) { f.mutter?.weg(); },
  einstellungen: [
    // Der Hangar liegt still. Hinten die Lumen, die Rampe geschlossen.
    { ...RAUM, dauer: 10, mm: 27, blende: .002, wackeln: .3, kam: [[0, [5.4, 1.15, 17.2], [2.4, 2.9, -5], { fokus: 16 }], [1, [3.9, 1.5, 14.2], [2.2, 3.0, -5], { fokus: 16 }]], bild(f, t) { nacht(f, t, .42); wand(f, 0); f.schwarz = rampe(t, .2, 2.6); } },
    // Einzelne Stimmen. An der Wand Kabel, Wurzeln, Dunkelheit.
    { ...RAUM, dauer: 10.6, mm: 32, blende: .006, wackeln: .4, kam: [[0, [-3.6, .55, 14.9], [-12, 1.6, 7.0], { fokus: 5 }], [1, [-5.0, .75, 12.6], [-12, 2.4, 8.4], { fokus: 5 }]], bild(f, t) { nacht(f, t, .5); wand(f, 0); } },
    // Die Wand bewegt sich. Was wie Kabel aussah, ist ein Rücken.
    { ...RAUM, dauer: 9, mm: 42, blende: .008, wackeln: .5, kam: [[0, [-5.6, 1.5, 11.6], [-10.6, 1.6, 9.0], { fokus: 4.8 }], [1, [-5.9, 1.3, 11.0], [-10.2, 2.7, 9.0], { fokus: 4.6 }]], bild(f, t) { nacht(f, t, .5); wand(f, rampe(t, 1.6, 9) * .42); f.stoss = .12 * rampe(t, 2, 8); } },
    // Sie richtet sich auf
    { ...RAUM, dauer: 11.4, mm: 24, blende: .003, wackeln: .5, kam: [[0, [-3.4, .42, 10.6], [-9.4, 1.9, 9.0], { fokus: 6 }], [.55, [-3.0, .5, 10.4], [-9.4, 3.1, 9.0], { fokus: 6.4 }], [1, [-2.4, .6, 10.2], [-9.4, 3.3, 9.0], { fokus: 7 }]],
      bild(f, t) { nacht(f, t, .55 + .25 * Math.sin(t * 61) * +(t > 8 && Math.sin(t * 9) > .2)); wand(f, .42 + .58 * rampe(t, 0, 6.2)); const m = f.mutter; if (m) { m.erregt = rampe(t, 2, 7); m.kiefer = f.pegel * .9; m.maul = rampe(t, 5, 8); m.schau(v.set(-2.6, 1.6, 10.4)); einmal(f, 'ruf', t > 5.4, () => m.spiele('rufen')); } f.stoss = .15 + .5 * rampe(t, 6, 8) * (1 - rampe(t, 9.6, 11)); } },
    // Ganz nah: alle Münder, ein Satz. Dann schreit sie.
    { ...RAUM, dauer: 9, mm: 46, blende: .008, wackeln: .8, kam: [[0, [-5.2, 2.2, 10.0], [-9.2, 3.7, 9.0], { fokus: 4.2 }], [1, [-6.2, 2.7, 9.7], [-9.2, 3.9, 9.0], { fokus: 3.2 }]],
      bild(f, t) { wand(f, 1); const m = f.mutter, br = rampe(t, 1.6, 2.2); nacht(f, t, .5 + .4 * br * Math.max(0, Math.sin(t * 57))); if (m) { m.erregt = 1; m.schau(v.set(-5.4, 2.2, 10)); einmal(f, 'schrei', t > 1.5, () => m.spiele('bruellen')); } f.stoss = .2 + 1.1 * br * Math.exp(-Math.max(0, t - 2.4) * .55); f.schwarz = t > 7.4 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.flaeche([32.7, 49, 65.4], 40, { laut: .26, ein: 5, weg: 6, hell: [110, 240, 200, 520, 700] }); k.strom(180, 'lowpass', 48, { laut: .10, ein: 3, weg: 1 }); }], [3, k => k.metall(.10, 58, 5, .5)], [6.4, k => k.metall(.07, 171, 4, -.5)], [8, k => k.atem(true, .08)], [9.8, k => k.atem(false, .08)],
    [10.4, k => k.cluster(196, 12, { laut: .05, spann: 6 })], [16.4, k => k.metall(.08, 92, 4, -.7)], [18.6, k => { for (let i = 0; i < 6; i++) k.stoss(1500 + i * 210, 'bandpass', .05, .06 + i * .03, .5, { q: 4, seite: -.6 }); }],
    [21.4, k => { k.reissen(.16, 5, 38); k.schlag(.6, 34); }], [23, k => k.herz(.5)], [24, k => k.herz(.5)], [25, k => k.herz(.55)], [26, k => k.herz(.55)], [27, k => k.herz(.6)], [28, k => k.herz(.6)], [26.6, k => k.reissen(.2, 4, 46)],
    [29.6, k => { k.schlag(1.2, 30); k.flaeche([36.7, 55, 58.3, 73.4, 110], 13, { laut: .28, ein: 6, weg: 1.5, hell: [200, 900, 2200, 2600] }); k.cluster(294, 11, { laut: .07, spann: 5, ziel: 1 }); }], [32, k => k.metall(.4, 44, 5)], [34.4, k => k.sog(2.2, .3)], [36.5, k => { k.schlag(1.5, 28); k.metall(.4, 38, 5); }],
    [42.6, k => { k.schlag(1.6, 27); k.reissen(.5, 4, 58); k.strom(900, 'bandpass', 4.4, { laut: .34, ein: .1, weg: 1.4, q: .8, bis: 420 }); k.cluster(740, 4.6, { laut: .14, spann: 9 }); }], [48.4, k => k.schlag(1.4, 30)],
  ],
};
function nacht(f, t, k) { allgemein.strom.value = k; f.scheinwerfer([-3.2, 6.8, 12.4], [-9.6, 1.6, 9.0], [.62, .80, 1], 34, .5); }
// k = 0: tief zwischen den Wurzeln, mit dem Rücken zum Raum. 1: aufgerichtet, dem Spieler zugewandt.
function wand(f, k) { const m = f.mutter, n = f.nest; if (!m) return; const y = n[1] - 2.9 * (1 - k), d = -1.3 + (1.35 + 1.3) * rampe(k, .3, .85); if (!f.steht) { m.setze(n[0], y, n[2], d); f.steht = true; } m.ort.set(n[0] - .9 * (1 - k), y, n[2]); m.hoehe = y; m.drehung = d; }
