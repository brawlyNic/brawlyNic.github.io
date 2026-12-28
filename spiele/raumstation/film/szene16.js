// s16_wrack: Kajas Kabine liegt im Eis von Nyx IV. Das Foto vom Baumhaus steckt im Schnee. 40 Sekunden, in Kapitel 15.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { Figur } from './leute.js';
import { foto } from './requisiten.js';
import { Bau, wuerfeln } from './bau.js';
import { buehne } from './ort.js';

// Räume in Weltkoordinaten: Gang von (-10.4, 13) nach (-10.6, -12), Kabine bei (-14.4, .7). Bühne: Boden der Kabine
const R = { ort: 'raum' }, E = { ort: 'raum', buehne: true }, v = new T.Vector3(), ENDE = [-10.7, -7.4];
/** Schneewehe, in der das Foto steckt */
function wehe(stoff) { const b = new Bau(), z = wuerfeln(16), k = Array.from({ length: 9 }, () => [z(-.34, .34), z(-.02, .01), z(-.24, .24), z(.09, .17)]); b.stil({ f: '#dfe8ee', tafel: 0, rau: .85, met: 0 }); b.sdf((x, y, z2) => { let d = 9; for (const [a, c, e, r] of k) { const q = Math.hypot(x - a, (y - c) * 2.1, z2 - e) - r; const h = Math.max(.10 - Math.abs(d - q), 0) / .10; d = Math.min(d, q) - h * h * .025; } return d * .55 + .004 * Math.sin(x * 40) * Math.sin(z2 * 37); }, [-.56, -.05, -.46], [.56, .14, .46], .02); return b.netz(stoff); }
function bild(f, hebt = 0, dreht = 0) { const p = f.foto, t = f.t; p.position.set(.02 * hebt, .10 + .80 * hebt, .05 + .22 * hebt); p.rotation.set(-.42 + .12 * hebt, Math.PI * dreht + .25 * (1 - hebt), .20 * (1 - hebt) + .012 * Math.sin(t * 1.9), 'YXZ'); p.material.color.setRGB(.50, .45, .38); p.userData.hinten.material.color.setRGB(.42, .42, .42); }
export const s16 = {
  id: 's16_wrack', zeilen: [[14.6, 's16_1'], [34.0, 's16_2']],
  async vorbereiten(f) {
    const b = f.b = buehne(f, [-14.05, .13, .55], Math.PI / 2, { hoehe: 1 }); f.wehe = b.dazu(wehe(b.stoff)); f.foto = b.dazu(foto()); const j = f.jona = new Figur('jona', 'steht', b.stoff, new T.Group()); j.gruppe.children[0].visible = false; b.dazu(j.gruppe, .02, -.30, .74, Math.PI); b.fertig(); j.gruppe.visible = false;
    try { f.jaeger = await f.spiel.aliens?.darsteller?.('jaeger'); } catch (e) { console.info(e?.message); }
  },
  async ende(f) { f.jaeger?.weg(); f.b?.weg(); },
  einstellungen: [
    // Der Gang der Quartiere, gekippt. Schnee liegt auf den Türen
    { ...R, dauer: 9.4, mm: 26, blende: .003, wackeln: .3, kam: [[0, [-10.2, 1.9, 9.4], [-10.7, 1.2, -4], { rolle: -.16, fokus: 6 }], [1, [-10.5, 1.8, 5.6], [-10.9, 1.2, -5], { rolle: -.10, fokus: 6 }]], bild(f, t) { bild(f); f.schwarz = rampe(t, 0, 1.6); } },
    // Kajas Kabine. Das Foto steckt im Eis
    { ...E, dauer: 9.6, mm: 32, blende: .008, wackeln: .3, kam: [[0, [-.55, 1.25, 1.75], [0, .16, 0], { fokus: 2.1 }], [1, [-.04, .42, .58], [0, .10, .04], { fokus: .62 }]], bild(f) { bild(f); f.jona.gruppe.visible = false; licht(f); } },
    // Jona hebt es auf und dreht es um
    { ...E, dauer: 11, mm: 46, blende: .009, wackeln: .35, kam: [[0, [.02, 1.02, .82], [.02, .84, .26], { fokus: .60 }], [1, [.02, .99, .70], [.02, .90, .27], { fokus: .45 }]], bild(f, t) { bild(f, 1, rampe(t, 4.2, 5.8)); f.foto.position.y += .10 * (rampe(t, 0, 1.6) - 1); const p = f.foto.position, g = f.jona.gruppe; g.visible = true; f.jona.greife(1, v.set(g.position.x - p.x - .135, p.y - g.position.y - .115, g.position.z - p.z - .015), { dreh: [-2.7, 0, .35], ellbogen: [-.7, -1, 0] }); f.jona.greife(0, v.set(g.position.x - p.x + .30, .75, .2)); licht(f); } },
    // Am Ende des Gangs wischt etwas Schnee von einer Tür
    { ...R, dauer: 10, mm: 40, blende: .006, wackeln: .3, kam: [[0, [-10.9, 1.75, 2.4], [ENDE[0], 1.75, ENDE[1]], { rolle: -.05, fokus: 9.4 }], [1, [-10.9, 1.72, 1.5], [ENDE[0], 1.95, ENDE[1]], { rolle: -.05, fokus: 8.6 }]],
      bild(f, t) { f.jona.gruppe.visible = false; bild(f, 1, 1); const j = f.jaeger; f.scheinwerfer([-9.6, 2.7, -11.2], [ENDE[0], 1.1, ENDE[1]], [.62, .8, 1], 30, .5); if (j) { if (!f.da) { f.da = true; j.setze(ENDE[0], null, ENDE[1], -1.35); j.vier = 0; } const w = Math.sin(t * 1.5); j.drehung = -1.35 + .16 * w; j.kipp = .20 + .07 * Math.cos(t * 3); if (t > 5.8) { j.drehung = -1.35 + 2.1 * rampe(t, 7.2, 8.6); j.schau(t > 7 ? v.set(-10.9, 1.7, 1.5) : null); } j.kiefer = f.zeile === 's16_2' ? .2 + f.pegel * .6 : 0; } f.schwarz = t > 9.2 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.strom(300, 'bandpass', 39, { laut: .12, ein: 2, weg: 1, q: .8, bis: 420 }); k.flaeche([55, 82.4, 110], 30, { laut: .15, ein: 5, weg: 7, hell: [160, 420, 300] }); }], [2.4, k => k.metall(.12, 61, 5, -.5)], [6.8, k => k.metall(.10, 83, 4, .5)], [9.6, k => k.flaeche([220, 277.2, 329.6, 415.3], 20, { laut: .06, ein: 4, weg: 8, hell: [400, 1500, 500], art: 'triangle' })], [19.4, k => { k.stoss(2600, 'highpass', .07, .5, .2); }], [20.4, k => k.atem(true, .08)], [22.6, k => k.atem(false, .07)], [23.4, k => k.stoss(3400, 'highpass', .04, .4, .1)], [27.4, k => k.atem(true, .06)],
    [30, k => { k.cluster(415, 9.6, { laut: .05, spann: 4, ziel: 1 }); k.schlag(.5, 38); }], ...[30.4, 32.5, 34.6].flatMap(t => [[t, k => k.stoss(1500, 'bandpass', .12, .9, .5, { q: 1, nachFreq: 700, seite: -.2 })], [t + 1.05, k => k.stoss(1100, 'bandpass', .10, .9, .5, { q: 1, nachFreq: 1700, seite: .2 })]]), [36.4, k => k.herz(.5)], [37.2, k => k.herz(.55)], [38, k => k.herz(.6)], [39.2, k => k.schlag(1.2, 32)],
  ],
};
function licht(f) { f.scheinwerfer(f.b.a(-.9, 2.5, .5), f.b.a(0, .2, .1), [.80, .90, 1], 10, .5); }
