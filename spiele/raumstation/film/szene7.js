// s07_wahrheit: Tag 212. Kaja nimmt ihre letzte Nachricht auf. Dann die Gegenwart, dieselbe Stelle, und ihre Stimme am Funk. 90 Sekunden, Mitte von Kapitel 6.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { Bau, wuerfeln } from './bau.js';
import { Figur } from './leute.js';
import { funkpult } from './requisiten.js';
import { buehne } from './ort.js';

// Bühne: Ursprung unter dem Funkgerät der Krankenstation. Kaja sitzt am Tisch und blickt nach -z, hinter ihr (+z) liegen Tür und Bett.
const H = .79, v = new T.Vector3(), E = { ort: 'raum', buehne: true }, SCHIRM = [-.325, 1.455, -.052];
function schild() {          // wie das Schild auf dem Tuch in raeume/labor
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d9d8d2'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#e07a26'; g.fillRect(0, 0, 512, 46); g.textAlign = 'center'; g.fillStyle = '#1b2022'; g.font = '700 84px Saira, sans-serif'; g.fillText('K. VOSS', 256, 146); g.font = '500 44px Saira, sans-serif'; g.fillText('Technik', 256, 208);
  const z = wuerfeln(8); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(60,50,40,${z(.05, .3)})`; g.lineWidth = z(.6, 2); const x = z(0, 512), y = z(0, 256); g.beginPath(); g.moveTo(x, y); g.lineTo(x + z(-60, 60), y + z(-14, 14)); g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(.15, .075), new T.MeshStandardMaterial({ map: t, roughness: .4 }));
}

export const s07 = {
  id: 's07_wahrheit', stimmen: ['s06_2'],
  zeilen: [[3.6, 's07_1'], [9.4, 's07_2'], [15.4, 's07_3'], [30.4, 's07_4'], [37.4, 's07_5'], [44.4, 's07_6'], [83.6, 's07_7']],
  async vorbereiten(f) {
    const b = f.b = buehne(f, [-7.45, 0, -6.07], 0), k = f.kaja = new Figur('kaja', 'sitzt', b.stoff); b.dazu(k.gruppe, 0, 0, .74, Math.PI);
    f.pult = funkpult(b.stoff); f.pult.schirm.scale.set(.88 / .37, .46 / .23, 1); b.dazu(f.pult.schirm, ...SCHIRM); f.schild = b.dazu(schild(), .28, H + .003, .19); f.schild.rotation.set(-Math.PI / 2, 0, .12);
    const m = new Bau(); m.stil({ f: '#24292c', tafel: 0, rau: .8 }); m.kasten(0, .43, .74, .42, .06, .42, .03); m.kasten(0, .21, .74, .06, .40, .06); m.kasten(0, .02, .74, .5, .04, .5, .01); f.hocker = b.dazu(m.netz(b.stoff)); b.fertig();
  },
  async ende(f) { f.b?.weg(); },
  einstellungen: [
    // Tag 212: Kaja von hinten am Funkgerät
    { ...E, dauer: 14.6, mm: 32, blende: .006, wackeln: .5, kam: [[0, [1.05, 1.50, 2.75], [-.05, 1.12, 0], { fokus: 2.2 }], [1, [.55, 1.36, 1.85], [-.10, 1.18, 0], { fokus: 1.25 }]], bild(f, t) { damals(f); f.schwarz = rampe(t, .3, 2.6); } },
    // Der Schirm, ihre Hand am Regler
    { ...E, dauer: 5, mm: 55, blende: .010, wackeln: .5, kam: [[0, [.42, 1.46, 1.75], [-.24, 1.40, -.05], { fokus: 1.9 }], [1, [.30, 1.45, 1.52], [-.26, 1.42, -.05], { fokus: 1.68 }]], bild(f) { damals(f); } },
    // Sie hält inne. Draußen spricht jemand mit ihrer eigenen Stimme.
    { ...E, dauer: 9.4, mm: 45, blende: .009, wackeln: .4, kam: [[0, [-1.36, 1.30, .40], [.25, 1.10, 1.05], { fokus: 1.45 }], [1, [-1.18, 1.27, .46], [.22, 1.12, 1.08], { fokus: 1.25 }]], bild(f, t) { damals(f, .35 * rampe(t, .2, 1.2) + .65 * rampe(t, 2.6, 3.8)); allgemein.strom.value *= .6; f.stoss = .5 * Math.exp(-Math.max(0, t - 5.6) * 3) * +(t > 5.6); } },
    // Sie redet zu Ende
    { ...E, dauer: 9.6, mm: 50, blende: .009, wackeln: .5, kam: [[0, [.62, 1.25, 1.42], [-.10, 1.14, .2], { fokus: .95 }], [1, [.50, 1.24, 1.26], [-.12, 1.15, .2], { fokus: .80 }]], bild(f, t) { damals(f, 1 - rampe(t, .2, 1)); } },
    // Ihr Namensschild liegt auf dem Tisch, ihre Hand daneben
    { ...E, dauer: 10.4, mm: 50, blende: .012, wackeln: .5, kam: [[0, [.46, 1.06, .62], [.28, H, .20], { fokus: .52 }], [1, [.38, 1.02, .54], [.28, H, .20], { fokus: .43 }]], bild(f, t) { damals(f, 0, true); const q = rampe(t, 2.2, 4.4), z = Math.sin(t * 19) * .0012; f.kaja.greife(1, v.set(-.40 + .085 * q + z, H + .03 + .02 * Math.sin(q * 3.14), .27 + .10 * q), { dreh: [-1.5, 3.14, .1 + .5 * q] }); f.scheinwerfer(f.b.a(-.25, 1.5, .1), f.b.a(.24, H, .27), [.55, .95, 1], 2.6, .7); f.stoss = .35 * Math.exp(-Math.max(0, t - 3.4) * 3) * +(t > 3.4); } },
    // Senden. Der Balken bleibt hängen.
    { ...E, dauer: 12.4, mm: 48, blende: .008, wackeln: .5, kam: [[0, [.16, 1.38, 1.50], [-.26, 1.42, -.05], { fokus: 1.6 }], [1, [-.12, 1.42, 1.12], [-.32, 1.45, -.05], { fokus: 1.18 }]], bild(f, t) { damals(f); f.kaja.greife(1, v.set(.14 + .1 * rampe(t, 1.4, 2.6), .93 - .05 * rampe(t, .7, 1.0) + .04 * rampe(t, 1.4, 2), .52 - .1 * rampe(t, 1.4, 2.6)), { dreh: [-1.0, 3.14, 0] }); f.schwarz = t > 11.6 ? 0 : 1; } },
    // Heute: dieselbe Stelle, leer. Unter dem Tuch liegt jemand.
    { ...E, dauer: 16.6, mm: 32, blende: .006, wackeln: .3, kam: [[0, [1.0, 1.50, 2.55], [-.05, 1.12, 0], { fokus: 2.4 }], [.38, [.98, 1.52, 2.6], [-.15, 1.12, 0], { fokus: 2.4 }], [.62, [.94, 1.50, 2.6], [-1.0, .85, 1.6], { fokus: 2.0 }], [1, [.80, 1.38, 2.7], [-.30, .42, 3.2], { fokus: 1.5 }]], bild(f, t) { heute(f); f.schwarz = rampe(t, .6, 3.2); } },
    // Das Namensschild. Stille. Dann knackt dein Funkgerät.
    { ...E, dauer: 12, mm: 58, blende: .012, wackeln: .3, kam: [[0, [.10, .98, 3.24], [-.48, .47, 3.14], { fokus: .75 }], [1, [-.04, .86, 3.22], [-.48, .47, 3.14], { fokus: .56 }]], bild(f, t) { heute(f); f.schwarz = t > 10.6 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.flaeche([55, 82.4, 110], 62, { laut: .16, ein: 5, weg: 1, hell: [180, 420, 300, 700, 500] }); k.strom(320, 'lowpass', 62, { laut: .07, ein: 2, weg: .4 }); }], [1.2, k => k.atem(true, .08)], [2.6, k => k.klick(.18)], [8, k => k.atem(true, .06)],
    [19.4, k => k.metall(.10, 88, 3, .5)], [22, k => k.stimme(k.puffer.s06_2, { laut: .22, nass: 1.1 })], [24, k => k.herz(.4)], [25.2, k => { k.schlag(.9, 44); k.metall(.35, 62, 3); }], [26, k => k.herz(.45)], [27, k => k.herz(.5)], [28, k => k.atem(true, .10)], [29.4, k => k.atem(false, .09)],
    [29.5, k => k.flaeche([146.8, 174.6, 220, 293.7], 22, { laut: .10, ein: 5, weg: 5, hell: [300, 900, 600], art: 'triangle' })], [42, k => { k.schlag(1, 42); k.reissen(.18, 1.6, 90); }], [46, k => { k.schlag(1, 42); k.metall(.3, 71, 2); }], [49.9, k => k.klick(.35)], [50.6, k => k.strom(1900, 'bandpass', 8, { laut: .03, ein: .2, weg: .5 })], [55, k => { k.piep(330, .07, .3); k.schlag(1.1, 40); }], [56, k => k.piep(330, .07, .3)], [57, k => k.piep(330, .07, .3)], [58.4, k => { k.reissen(.4, 2.6, 74); k.schlag(1.2, 36); }], [60.8, k => { k.schlag(1.4, 30); k.metall(.4, 46, 5); }],
    [64, k => { k.flaeche([36.7, 55], 26, { laut: .16, ein: 6, weg: 4, hell: [100, 220, 150] }); k.strom(200, 'lowpass', 26, { laut: .06, ein: 3, weg: 2 }); }], [70, k => k.metall(.03, 290, 5, .4)], [74, k => k.flaeche([110, 130.8, 164.8], 9, { laut: .07, ein: 3, weg: 4, hell: [300, 700, 300], art: 'triangle' })],
    [82.4, k => { k.stoss(2600, 'bandpass', .22, .12, .1, { q: 1.2 }); k.strom(2200, 'bandpass', 5, { laut: .05, ein: .05, weg: .2 }); }], [83.1, k => k.stoss(1900, 'bandpass', .16, .08, .1, { q: 1.2 })], [86.6, k => { k.schlag(1.3, 30); k.cluster(932, 3, { laut: .06, spann: 4 }); }], [89.4, k => k.stoss(2600, 'bandpass', .3, .1, .1)],
  ],
};
function damals(f, horcht = 0, amTisch = false) {
  const g = f.t, k = f.kaja, b = f.b; k.gruppe.visible = true; f.hocker.visible = f.schild.visible = true; f.pult.schirm.visible = true; const send = g > 49.9 ? Math.min(.72, (g - 49.9) * .16 * (1 + .4 * Math.sin(g * 5))) : 0; f.pult.bild(send, { pegel: f.pegel, t: g, fehler: +(g > 55) });
  const an = .9 + .1 * Math.sin(g * 31) * +(Math.sin(g * 1.3) > .7); allgemein.strom.value = .8 * an; k.kopf.rotation.set(.16 - .1 * horcht + .02 * Math.sin(g * 1.1) + f.pegel * .03, -1.0 * horcht + .05 * Math.sin(g * .53), .04 * Math.sin(g * .7), 'YXZ'); k.greife(0, v.set(.17, H + .05, .50), { dreh: [-1.4, 3.14, -.1] }); if (g < 49 && !amTisch) k.greife(1, v.set(-.15, H + .05, .46), { dreh: [-1.4, 3.14, .1] });
  f.scheinwerfer(b.a(.1, 1.12, .1), b.a(0, 1.12, .9), [.42, .95, 1], 1.5 * an * (.8 + .4 * f.pegel), 1.1);
}
function heute(f) { const g = f.t; for (const o of [f.kaja.gruppe, f.hocker, f.schild, f.pult.schirm]) o.visible = false; allgemein.strom.value = .7 + .02 * Math.sin(g); f.scheinwerfer(f.b.a(.6, 2.4, 2.6), f.b.a(-.35, .4, 3.25), [.85, .94, 1], 7, .42); }
