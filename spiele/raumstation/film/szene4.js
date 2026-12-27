// s04_kabine: Ein Foto, ein Teller, Kajas Stimme auf dem Rekorder. Und etwas hinter dem Gitter, das zuhört. 41 Sekunden, Mitte von Kapitel 3.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { foto } from './requisiten.js';

const v = new T.Vector3(), RAUM = { ort: 'raum' };
/** Es kauert im Schacht hinter der Wand, nur der Kopf ist durch das Gitter zu sehen. k = 0 tief im Dunkel, 1 am Gitter */
function lauscht(f, k, quer = 0) { const j = f.jaeger, G = f.gitter; if (!j) return; j.netz.visible = true; const x = G[0] - .98 + .30 * k, y = G[1] - 1.98; j.boden = () => y; j.setze(x, y, G[2] + quer, Math.PI / 2 + .1 * Math.sin(f.t * .7)); j.vier = 0; j.schau(v.set(G[0] + 2, G[1] - .5, G[2])); }
export const s04 = {
  id: 's04_kabine', zeilen: [[4.0, 's04_1'], [13.6, 's04_2'], [23.4, 's04_3'], [35.4, 's04_4']],
  async vorbereiten(f) {
    const s = f.spiel, r = s.raum, p = r.punkte; f.gitter = p.gitter || [.9, 2.45, -7.75]; f.tisch = p.tisch || [2.35, .77, -10.28];
    // Das Foto hängt danach weiter an der Wand, bis der Raum gewechselt wird
    if (!r.kajasFoto) { const b = r.kajasFoto = foto(); b.scale.setScalar(3.45); b.rotation.set(0, Math.PI / 2, 0); b.rotateZ(-.05); b.position.set(f.gitter[0] + .012, 1.62, f.gitter[2] + .25); b.name = 'kajas_foto'; r.gruppe.add(b); }
    f.jaeger = await s.aliens?.darsteller?.('jaeger'); if (f.jaeger) f.jaeger.netz.visible = false;
  },
  async ende(f) { f.jaeger?.weg(); },
  einstellungen: [
    // Ein Foto: zwei Kinder unter einem Baumhaus, eines mit Gipsarm
    { ...RAUM, dauer: 10, mm: 45, blende: .010, wackeln: .35, kam: [[0, [2.55, 1.66, -7.0], [.92, 1.70, -7.55], { fokus: 1.7 }], [1, [1.82, 1.64, -7.36], [.92, 1.625, -7.50], { fokus: .91 }]], bild(f, t) { f.schwarz = rampe(t, .3, 2); allgemein.strom.value = .85; } },
    // Ein Teller, zwei Tage alt. Der Rekorder blinkt.
    { ...RAUM, dauer: 9.4, mm: 45, blende: .012, wackeln: .3, kam: [[0, [1.62, 1.14, -9.42], [1.82, .80, -10.26], { fokus: .92 }], [.35, [1.80, 1.12, -9.44], [1.95, .80, -10.26], { fokus: .9 }], [1, [2.36, 1.06, -9.62], [2.38, .82, -10.24], { fokus: .67 }]], bild() { allgemein.strom.value = .85; } },
    // Die Kamera wandert zum Lüftungsgitter
    { ...RAUM, dauer: 10.4, mm: 38, blende: .007, wackeln: .3, kam: [[0, [2.62, 1.18, -9.35], [2.38, .84, -10.24], { fokus: .95 }], [.30, [2.66, 1.24, -9.2], [2.2, .95, -10.1], { fokus: 1.1 }], [.66, [2.62, 1.42, -8.7], [1.1, 1.75, -8.35], { fokus: 1.7 }], [1, [2.35, 1.62, -8.2], [.9, 2.36, -7.75], { fokus: 1.65 }]], bild(f, t) { allgemein.strom.value = .85 - .35 * rampe(t, 4, 10.4); if (t > 5) lauscht(f, .05 + .15 * f.pegel, .03 * Math.sin(t * 1.3)); } },
    // Hinter dem Gitter bewegt sich etwas. Es spricht den letzten Satz nach.
    { ...RAUM, dauer: 11.4, mm: 52, blende: .010, wackeln: .3, kam: [[0, [2.15, 1.72, -7.95], [.88, 2.42, -7.75], { fokus: 1.46 }], [1, [1.62, 1.98, -7.80], [.86, 2.39, -7.75], { fokus: .92 }]], bild(f, t) { allgemein.strom.value = .50 - .1 * rampe(t, 3, 6); lauscht(f, .15 + .30 * rampe(t, 1.2, 4) + .55 * rampe(t, 8.2, 8.55), .10 * (1 - rampe(t, 1, 4.5)) + .012 * Math.sin(t * 2)); if (f.jaeger) { f.jaeger.kiefer = .1 + .9 * f.pegel * +(t > 5); f.jaeger.erregt = rampe(t, 5, 7) * .6; }
      const G = f.gitter; f.scheinwerfer([G[0] + 1.5, G[1] - .9, G[2] + .6], [G[0] - .3, G[1], G[2]], [1, .74, .46], 4 + 4 * rampe(t, 4.6, 6), .42); f.stoss = t > 8.3 ? .8 * Math.exp(-(t - 8.3) * 2.2) : 0; f.schwarz = t > 9.7 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.strom(240, 'lowpass', 41, { laut: .06, ein: 2, weg: 1 }); k.flaeche([146.8, 220, 277.2, 329.6], 24, { laut: .10, ein: 4, weg: 7, hell: [300, 1100, 800], art: 'triangle' }); }], [3.5, k => k.klick(.3)], [3.55, k => k.strom(3200, 'bandpass', 23, { laut: .022, ein: .05, weg: .1, q: .7 })], [11, k => k.piep(880, .014, .08)], [12.8, k => k.piep(880, .014, .08)], [18.6, k => k.piep(880, .014, .08)],
    [21, k => k.flaeche([49, 73.4], 21, { laut: .16, ein: 5, weg: 1.4, hell: [110, 260, 200] })], [25.6, k => k.klick(.35)], [26.7, k => k.klick(.3)], [27.4, k => k.metall(.07, 233, 3, -.4)], [30.6, k => { k.stoss(500, 'lowpass', .16, .2, .4, { seite: -.2 }); k.metall(.05, 180, 3, -.2); }], ...[29.6, 30.8, 32, 33.1, 34.2].map(t => [t, k => k.herz(.4)]), [31.8, k => k.cluster(494, 6.4, { laut: .045, spann: 5, ziel: 1 })], [33, k => k.atem(true, .05)],
    [38.1, k => { k.schlag(1.2, 36); k.metall(.42, 96, 3); k.reissen(.22, 1.2, 80); }], [39.5, k => k.schlag(1.2, 28)],
  ],
};
