// s18_falks_ende: Falk nimmt den blinden Passagier mit in den Schacht. 60 Sekunden, Ende von Kapitel 17.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { falk, lebt, raumstoff } from './falk.js';
import { buehne } from './ort.js';

// Bühne: Mitte des Schachts, Bodenhöhe des Rosts, +z zeigt zum Hof, von dort sieht Jona zu
const E = { ort: 'raum', buehne: true }, v = new T.Vector3(), DA = 13, UM = 33.6, FALL = 40.6, WEG = 43;
function stand(f) {
  const t = f.t, e = f.falk, j = f.jaeger, korb = f.spiel.raum.beweglich.korb, spricht = f.zeile && f.zeile !== 's18_1', dreh = rampe(t, UM - 1.4, UM), arm = rampe(t, UM, UM + 1.2), a = Math.max(0, t - FALL), kipp = Math.min(1.35, a * a * .9), tief = Math.max(0, a - .75), y = -4.9 * tief * tief - .15 * kipp;
  if (korb) { korb.position.y = 2.35 * (1 - rampe(t, 50.4, 58)); korb.rotation.z = .035 * Math.sin(t * 1.3) * (1 - rampe(t, 54, 58)); korb.rotation.x = .02 * Math.sin(t * 1.7); }
  const vor = t < 10 ? [1.45, 2.35] : [.22, 1.92], g = e.gruppe; g.visible = t < WEG; g.position.set(vor[0], y, vor[1] - .35 * arm - 1.0 * Math.min(1.2, a)); g.rotation.set(-kipp * (dreh > .5 ? -1 : 1), t < 10 ? -.25 : Math.PI * dreh, 0, 'YXZ');
  f.loch.visible = t > 38.2 && t < 50;
  const winkt = t < 10 ? 1 : 0; if (winkt) { e.greife(1, v.set(-.42 + .10 * Math.sin(t * 5), 1.66, .16), { dreh: [3.0, 0, .25 * Math.sin(t * 5)], ellbogen: [-1, -.4, -.1] }); e.greife(0, v.set(.36, .98, .24), { dreh: [-1.3, 0, 0] }); }
  else if (t < UM) { const los = rampe(t, 31, 32); e.greife(1, v.set(-.20 + .05 * los, 1.0 - .06 * los, .26), { dreh: [-1.2, 0, 0] }); e.greife(0, v.set(.20, 1.0, .25), { dreh: [-1.2, 0, 0] }); } else for (const s of [0, 1]) e.greife(s, v.set((s ? -1 : 1) * (.34 - .24 * arm), 1.12 + .10 * arm, .30 + .12 * arm), { ellbogen: [s ? -1 : 1, -.2, 0], dreh: [-1.5, s ? .9 : -.9, 0] });
  e.kopf.rotation.set(.05 + .02 * Math.sin(t * 1.4) + (spricht ? .02 * Math.sin(t * 3) : 0) + .14 * arm, t > DA + 4 && t < UM - 1.4 ? .16 * Math.sin(rampe(t, 18, 19.4) * 3.14) : 0, .03 * Math.sin(t * .6), 'YXZ'); lebt(f, f.haut, spricht, { muede: .22 + .7 * rampe(t, 37, 38.6) });
  if (j) { const hoch = rampe(t, DA, DA + 4.2), p = f.b.a(vor[0] - .04, 0, .86 - 1.0 * Math.min(1.2, a) + .06 * Math.sin(t * .7)); if (!f.da) { f.da = true; j.setze(p[0], p[1] - 3, p[2], 0); j.folgtBoden = false; } j.netz.visible = t > DA && t < WEG; j.ort.set(p[0], p[1] - 1.7 * (1 - hoch) + y, p[2]); j.hoehe = j.ort.y; j.drehung = 0; j.vier = 0; j.kipp = .12 * hoch - kipp * .9; j.kiefer = f.zeile === 's18_1' ? .3 + f.pegel * .6 : .05; j.erregt = .5 * rampe(t, UM + .6, UM + 2) + .5 * Math.min(1, a); j.schau(v.set(...f.b.a(vor[0], 1.55, vor[1])).clone()); }
}
const blitz = f => { const t = f.t, b = (t > 14.6 && t < 14.75) || (t > 14.9 && t < 15.2) || (t > 33.9 && t < 34.1) || (t > 40.7 && t < 41) ? 1 : 0; return b; };
function licht(f, k = 30, von = [2.6, 3.2, 4.6], nach = [.2, 1.3, 1.4]) { const b = blitz(f); f.scheinwerfer(f.b.a(...von), f.b.a(...nach), b ? [.8, .9, 1] : [1, .80, .56], k * (1 + 2.6 * b), .7); }
export const s18 = {
  id: 's18_falks_ende', zeilen: [[17.4, 's18_1'], [21.2, 's18_2'], [26.0, 's18_3'], [37.0, 's18_4']],
  async vorbereiten(f) { const s = f.spiel; if (s.raum.fassung !== 'sturm') s.melde('variante', 'sturm'); const b = f.b = buehne(f, [0, .30, -19.3], 0, { hoehe: 1.3 }); f.haut = raumstoff(); f.falk = falk(b.stoff, f.haut); b.dazu(f.falk.gruppe); f.loch = new T.Mesh(new T.CircleGeometry(1.75, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000, fog: false })); b.dazu(f.loch, 0, .13, -.5); b.fertig(); try { f.jaeger = await s.aliens?.darsteller?.('jaeger'); } catch (e) { console.info(e?.message); } },
  async ende(f) { const k = f.spiel.raum.beweglich.korb; if (k) { k.position.y = 0; k.rotation.set(0, 0, 0); } f.jaeger?.weg(); f.b?.weg(); },
  einstellungen: [
    // Der Bohrturm schwankt. Falk steht an der Winde und winkt.
    { ...E, dauer: 10, mm: 26, blende: .002, wackeln: 1.0, kam: [[0, [-2.2, 1.35, 9.4], [.3, 2.6, 0], { rolle: .03, fokus: 7.5 }], [1, [-.9, 1.45, 6.9], [.7, 1.9, .8], { rolle: -.02, fokus: 4.8 }]], bild(f, t) { stand(f); licht(f, 34, [3.4, 3.4, 5.4], [1.4, 1.2, 2.2]); f.schwarz = rampe(t, 0, 1.6); } },
    // Hinter ihm richtet sich etwas auf
    { ...E, dauer: 10.6, mm: 36, blende: .006, wackeln: .8, kam: [[0, [-.55, 1.50, 5.2], [.20, 1.35, 1.9], { fokus: 3.4 }], [1, [-.35, 1.52, 4.3], [.18, 1.65, 1.3], { fokus: 2.9 }]], bild(f) { stand(f); licht(f, 26); } },
    // Falk dreht sich nicht um
    { ...E, dauer: 11.2, mm: 44, blende: .009, wackeln: .7, kam: [[0, [-.12, 1.56, 3.35], [.16, 1.66, 1.8], { fokus: 1.48 }], [1, [-.05, 1.56, 3.10], [.16, 1.64, 1.8], { fokus: 1.22 }]], bild(f) { stand(f); licht(f, 15, [2.2, 2.4, 4.4], [.2, 1.5, 1.8]); } },
    // Er legt beide Arme um das Ding
    { ...E, dauer: 8.6, mm: 34, blende: .005, wackeln: .8, kam: [[0, [2.5, 1.55, 3.0], [.2, 1.35, 1.3], { fokus: 2.8 }], [1, [2.9, 1.75, 2.2], [.2, 1.25, 1.1], { fokus: 2.9 }]], bild(f) { stand(f); licht(f, 24, [3.2, 3.0, 4.0]); } },
    // Zusammen kippen sie in den Schacht
    { ...E, dauer: 3.6, mm: 26, blende: .002, wackeln: 1.2, kam: [[0, [2.4, 2.5, 2.7], [.1, .8, .6], { fokus: 3 }], [1, [1.7, 3.1, 1.9], [.0, -.8, -.3], { fokus: 3.4 }]], bild(f, t) { stand(f); licht(f, 34, [2.8, 3.8, 3.4], [.1, .4, .4]); f.stoss = .5 * rampe(t, .4, .8) * (1 - rampe(t, 1.4, 3)); } },
    // Lange kein Geräusch
    { ...E, dauer: 6, mm: 30, wackeln: .5, kam: [[0, [.35, 3.0, 1.3], [.0, -1, -.6], {}], [1, [.25, 2.3, .8], [.0, -1, -.6], {}]], bild(f) { stand(f); licht(f, 14, [1.8, 3.4, 2.4], [0, 0, 0]); } },
    // Die Winde läuft weiter. Der Korb wartet.
    { ...E, dauer: 10, mm: 28, blende: .002, wackeln: .7, kam: [[0, [-1.6, 1.45, 5.6], [.2, 1.9, 0], { fokus: 5.6 }], [1, [-1.0, 1.5, 4.7], [.0, 1.1, 0], { fokus: 4.7 }]], bild(f, t) { stand(f); licht(f, 26, [3.0, 3.4, 4.8], [0, 1.2, 0]); f.schwarz = 1 - rampe(t, 8.6, 9.9); } },
  ],
  toene: [
    [.05, k => { k.strom(420, 'bandpass', 59, { laut: .34, ein: 1.5, weg: 2, q: .6, bis: 620 }); k.strom(1300, 'bandpass', 59, { laut: .09, ein: 3, weg: 2, q: 1.2, bis: 900 }); k.flaeche([41.2, 61.7, 82.4], 34, { laut: .22, ein: 5, weg: 5, hell: [130, 320, 420] }); }], ...[1.6, 4.4, 7.2].map(t => [t, k => k.reissen(.09, 2.2, 62)]), [2, k => k.strom(110, 'lowpass', 9, { laut: .3, ein: 1, weg: 1, bis: 130 })],
    [DA, k => { k.reissen(.12, 3.4, 48); k.cluster(311, 6, { laut: .05, spann: 5 }); }], [14.6, k => k.schlag(1.3, 30)], [15.8, k => k.strom(90, 'lowpass', 4, { laut: .8, ein: .1, weg: 3.4, bis: 50 })], [19.8, k => k.herz(.5)], [20.6, k => k.herz(.5)], [22, k => k.flaeche([110, 164.8, 196, 246.9], 20, { laut: .10, ein: 5, weg: 6, hell: [260, 1100, 700], art: 'triangle' })], [31.6, k => { k.klick(.34); k.metall(.26, 240, 1.8); }],
    [34, k => k.schlag(1.2, 32)], [35.4, k => k.reissen(.14, 2, 90)], [FALL, k => { k.reissen(.34, 2.2, 74); k.metall(.2, 130, 2.4); }], [41.4, k => k.sog(2.4, .34)], [50.2, k => { k.strom(110, 'lowpass', 8, { laut: .36, ein: .6, weg: .8, bis: 130 }); k.strom(900, 'bandpass', 8, { laut: .05, ein: .6, weg: .8, q: 5 }); }], [50.6, k => k.flaeche([73.4, 110, 146.8, 174.6], 9.4, { laut: .16, ein: 3, weg: 4, hell: [200, 700, 300] })], [58, k => { k.metall(.3, 88, 3); k.schlag(.7, 44); }],
  ],
};
