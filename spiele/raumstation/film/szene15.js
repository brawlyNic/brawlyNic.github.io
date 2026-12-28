// s15_falk: Eine Tür in Nyx-1 geht auf. Dahinter lebt ein Mensch. 60 Sekunden, Ende von Kapitel 14.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { falk, harpune, lebt, raumstoff, tassen } from './falk.js';
import { buehne } from './ort.js';

// Bühne: Ursprung auf dem Boden in der Tür, +z zeigt hinaus zu Jona, -z in die Hütte. Der Ofen steht bei (1.7, -5.8)
const E = { ort: 'raum', buehne: true }, v = new T.Vector3(), AUF = 12.4, SENKT = 26;
function stand(f) {
  const t = f.t, e = f.falk, r = f.spiel.raum, auf = rampe(t, AUF, AUF + 1.8); r.falktuer?.(auf);
  const wer = f.zeile || '', vor = rampe(t, AUF + 1.6, AUF + 3.2), runter = rampe(t, SENKT, SENKT + 2.6), halt = rampe(t, SENKT + 1.6, SENKT + 3), innen = t > 41.4;
  const h = f.harpune; h.visible = !innen; f.leiste.visible = true;
  if (t < AUF) { const s = rampe(t, 2.6, 3.5), z = -.86 + .62 * s + .012 * Math.sin(t * 5); h.position.set(.0 + .01 * Math.sin(t * 1.7), 1.60, z); h.rotation.set(.03 + .02 * Math.sin(t * 1.3), .05 * Math.sin(t * .9), 0); e.gruppe.position.set(.02, 0, -1.02); e.gruppe.rotation.y = 0; }
  else if (!innen) { e.gruppe.position.set(.02 - .10 * halt, 0, -.86 + .34 * vor); e.gruppe.rotation.set(.03 * halt, .10 * halt, .05 * halt); h.position.set(-.12 + e.gruppe.position.x, 1.20 - .46 * runter, e.gruppe.position.z + .30 - .06 * runter); h.rotation.set(-.02 + .95 * runter + .01 * Math.sin(t * 2), .06, 0); }
  if (!innen) { e.greife(1, v.set(-.12, 1.12 - .44 * runter, .30 - .06 * runter), { dreh: [-1.5 + .7 * runter, 0, -.2] }); if (halt < .02) e.greife(0, v.set(-.07, 1.17 - .25 * runter, .50), { dreh: [-1.4, .4, .6] }); else e.greife(0, v.set(-.05 + .62 * halt, .95 + .42 * halt, .42 - .18 * halt), { dreh: [-1.4 - 1.4 * halt, .2, .3 * (1 - halt)], ellbogen: [.8, -1, -.2] }); }
  else { e.gruppe.position.set(.72, 0, -5.0); e.gruppe.rotation.set(0, .55 - .75 * rampe(t, 51.4, 53), 0); e.greife(0, v.set(.17, .96, .24), { dreh: [-1.2, 0, 0] }); e.greife(1, v.set(-.15, .98, .26), { dreh: [-1.2, 0, 0] }); }
  const sieht = rampe(t, 31.6, 32.6) * (1 - rampe(t, 34, 35)), redet = wer.startsWith('s15'); e.kopf.rotation.set(.04 + .16 * halt * (1 - rampe(t, 29, 30.5)) + .015 * Math.sin(t * 1.1) + (redet ? .025 * Math.sin(t * 3.1) : 0), .55 * sieht + .03 * Math.sin(t * .7) + (innen ? .35 * (1 - rampe(t, 51.6, 53)) : 0), .03 * Math.sin(t * .5) + .05 * halt, 'YXZ'); lebt(f, f.haut, redet, { muede: .18 + .5 * halt * (1 - rampe(t, 28.4, 29.4)) });
}
export const s15 = {
  id: 's15_falk', zeilen: [[28.6, 's15_1'], [35.2, 's15_2'], [45.2, 's15_3']],
  async vorbereiten(f) { const b = f.b = buehne(f, [10.6, .16, 16.9], -Math.PI / 2, { hoehe: 1.3 }); f.haut = raumstoff(); f.falk = falk(b.stoff, f.haut); b.dazu(f.falk.gruppe); f.harpune = b.dazu(harpune(b.stoff)); f.leiste = b.dazu(tassen(b.stoff), 3.3, 1.42, -5.70); b.fertig(); },
  async ende(f) { f.spiel.raum.falktuer?.(0); f.b?.weg(); },
  einstellungen: [
    // Die Tür. Durch den Sehschlitz schiebt sich eine Harpune
    { ...E, dauer: 7.4, mm: 34, blende: .005, wackeln: .35, kam: [[0, [.35, 1.55, 2.3], [.02, 1.42, 0], { fokus: 2.2 }], [1, [.24, 1.60, 1.65], [.0, 1.56, 0], { fokus: 1.4 }]], bild(f, t) { stand(f); f.scheinwerfer(f.b.a(-1.4, 2.6, 2.6), f.b.a(0, 1.4, 0), [.75, .85, 1], 9, .6); f.schwarz = rampe(t, 0, 1.2); } },
    // Die Spitze, ganz nah
    { ...E, dauer: 5, mm: 55, blende: .014, wackeln: .4, kam: [[0, [.30, 1.66, 1.05], [.0, 1.61, .3], { fokus: .55 }], [1, [.22, 1.66, 1.0], [.0, 1.61, .2], { fokus: .95 }]], bild(f) { stand(f); f.scheinwerfer(f.b.a(-1.0, 2.2, 1.8), f.b.a(0, 1.6, 0), [.75, .85, 1], 12, .5); } },
    // Die Tür fährt auf. Ein Mann mit grauem Bart, eine Decke um die Schultern
    { ...E, dauer: 8, mm: 32, blende: .006, wackeln: .35, kam: [[0, [.10, 1.52, 2.35], [0, 1.30, -.4], { fokus: 2.8 }], [1, [.04, 1.55, 1.95], [0, 1.36, -.4], { fokus: 2.35 }]], bild(f) { stand(f); licht(f); } },
    // Er sieht Jona sehr lange an, dann lässt er die Harpune sinken
    { ...E, dauer: 14, mm: 48, blende: .010, wackeln: .3, kam: [[0, [-.10, 1.60, 1.10], [.0, 1.56, -.45], { fokus: 1.50 }], [.45, [-.06, 1.60, .80], [.0, 1.57, -.45], { fokus: 1.18 }], [1, [.02, 1.58, .92], [-.04, 1.52, -.45], { fokus: 1.30 }]], bild(f) { stand(f); licht(f); } },
    // Der Ofen glüht
    { ...E, dauer: 7, mm: 28, blende: .005, wackeln: .3, kam: [[0, [-.35, 1.52, -.7], [1.1, 1.05, -5.6], { fokus: 4.6 }], [1, [-.10, 1.48, -1.5], [1.3, 1.05, -5.6], { fokus: 3.9 }]], bild(f, t) { stand(f); f.falk.gruppe.visible = f.t > 41.4 || false; f.scheinwerfer(f.b.a(.6, 1.2, -4.4), f.b.a(1.4, 1.0, -6), [1, .62, .32], 6, .8); void t; } },
    // Sechs Tassen an der Wand. Fünf hängen mit der Öffnung nach unten
    { ...E, dauer: 9.4, mm: 42, blende: .011, wackeln: .25, kam: [[0, [2.75, 1.50, -4.72], [3.02, 1.42, -5.65], { fokus: 1.03 }], [1, [3.50, 1.48, -4.80], [3.62, 1.41, -5.65], { fokus: .9 }]], bild(f) { stand(f); f.scheinwerfer(f.b.a(1.6, 1.9, -4.2), f.b.a(3.4, 1.4, -6.0), [1, .72, .42], 14, .6); } },
    // Falk am Ofen
    { ...E, dauer: 9.2, mm: 40, blende: .009, wackeln: .3, kam: [[0, [.15, 1.56, -3.45], [.72, 1.50, -5.0], { fokus: 1.62 }], [1, [.25, 1.56, -3.70], [.72, 1.52, -5.0], { fokus: 1.36 }]], bild(f, t) { stand(f); f.scheinwerfer(f.b.a(1.9, .95, -4.0), f.b.a(.72, 1.45, -5.0), [1, .62, .34], 11 + 1.2 * Math.sin(f.t * 7), .8); f.schwarz = 1 - rampe(t, 7.6, 9); } },
  ],
  toene: [
    [.05, k => { k.strom(420, 'bandpass', 14, { laut: .10, ein: 1, weg: 3, q: .9, bis: 300 }); k.flaeche([41.2, 61.7, 82.4], 28, { laut: .18, ein: 4, weg: 6, hell: [140, 300, 220] }); }], [2.6, k => { k.stoss(1900, 'bandpass', .16, .7, .3, { q: 3, nachFreq: 900 }); k.metall(.10, 320, 1.6); }], [4.6, k => k.herz(.4)], [6, k => k.herz(.4)], [7.4, k => k.klick(.12)], [8.6, k => k.herz(.45)], [10.4, k => k.stoss(1500, 'bandpass', .12, .5, .3, { q: 3 })],
    [11.4, k => { k.metall(.40, 140, 2.2); k.schlag(.6, 60); }], [11.8, k => k.metall(.22, 171, 1.6, .3)], [AUF, k => { k.strom(240, 'bandpass', 2, { laut: .3, ein: .1, weg: .5, q: 2, bis: 420 }); k.schlag(.4, 52); }], [14, k => { k.strom(170, 'lowpass', 46, { laut: .07, ein: 2, weg: 3 }); k.atem(true, .07); }], [16, k => k.atem(false, .06)], [18.4, k => k.atem(true, .05)], [20.4, k => k.atem(false, .05)],
    [22, k => k.flaeche([110, 164.8, 220, 277.2], 22, { laut: .09, ein: 6, weg: 8, hell: [260, 900, 1300, 400], art: 'triangle' })], [SENKT + .6, k => k.atem(false, .11)], [SENKT + 2.2, k => { k.klick(.14); k.metall(.08, 210, 1); }], ...[36, 38.2, 40.9, 43.1, 47, 50.4, 53, 56].map((t, i) => [t, k => { k.stoss(1700 + i * 190 % 900, 'bandpass', .07, .03, .2, { q: 2, seite: .3 }); }]), [41.6, k => k.flaeche([98, 146.8, 196, 246.9, 293.7], 19, { laut: .11, ein: 4, weg: 8, hell: [300, 1300, 500], art: 'triangle' })],
  ],
};
/** Kaltes Licht vom Hof auf sein Gesicht, warmes aus der Hütte bleibt vom Raum */
function licht(f) { f.scheinwerfer(f.b.a(-1.3, 2.2, 1.7), f.b.a(0, 1.45, -.5), [.82, .90, 1], 17 * rampe(f.t, AUF, AUF + 1.4), .55); }
