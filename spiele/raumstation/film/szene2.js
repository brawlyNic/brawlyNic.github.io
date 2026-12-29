// s02_anflug: Anflug auf die schweigende Station, das Andocken misslingt, das leere Deck. Nach dem Training.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { BLINK, DUESEN, KRAGEN, POSITION, RING, RISS, STRAHLER } from './draussen.js';

const v = new T.Vector3(), HAFEN = RING.aussen - .4 + 4.6;       // Vorderkante des Andockkragens an Hauptschleuse 2
export function triebwerke(f, kraft, t) {
  const { lumen: s, lichter: l } = f.aussen, z = .93 + .07 * Math.sin(t * 57) * Math.sin(t * 23); s.updateMatrixWorld();
  for (const d of DUESEN) { if (kraft > .02) { v.set(d[0], d[1], d[2] - .1).applyMatrix4(s.matrixWorld); l.an(v, 1.1 * kraft * z, 3.0 * kraft * z, 6.4 * kraft * z, 1.0 + kraft * .8); for (let i = 1; i < 6; i++) { v.set(d[0], d[1], d[2] + i * .75 * kraft).applyMatrix4(s.matrixWorld); l.an(v, .12 * kraft * z / i, .42 * kraft * z / i, 1.2 * kraft * z / i, 1.0 - i * .1); } } }
  for (const [i, r, g, b] of [[0, 1.6, .06, .03], [1, .05, 1.5, .3]]) { v.fromArray(POSITION[i]).applyMatrix4(s.matrixWorld); l.an(v, r, g, b, .55); }
  if (Math.sin(t * 3.1) > .86) { v.fromArray(BLINK).applyMatrix4(s.matrixWorld); l.an(v, 5, .35, .18, .7); }
}
function scheinwerfer(f, i, kraft, reich = 60) { const s = f.aussen.lumen; for (const p of STRAHLER) { v.fromArray(p).applyMatrix4(s.matrixWorld); f.aussen.lichter.an(v, 2.4 * kraft, 2.2 * kraft, 1.8 * kraft, 1.1); } v.set(0, -.6, -11).applyMatrix4(s.matrixWorld); f.aussen.lampe(i, v, reich, 150 * kraft, 138 * kraft, 112 * kraft); }
function draussen(f, x, y, z, rot = [0, 0, 0]) { const w = f.aussen; w.leck = false; w.cockpit.gruppe.visible = false; w.lumen.visible = w.station.visible = w.truemmer.visible = true; w.tor.gruppe.visible = false; w.lumen.position.set(x, y, z); w.lumen.rotation.set(...rot); w.lumen.updateMatrixWorld(); }
const NAH = HAFEN - KRAGEN, L = { ort: 'draussen', nah: .5 };       // Lumen-Ursprung, wenn die Kragen sich berühren
const RAUM = { ort: 'raum' };
export const s02 = {
  id: 's02_anflug', anschluss: true,
  zeilen: [[3.0, 's02_1'], [12.2, 's02_2'], [22.6, 's02_3'], [31.6, 's02_4'], [44.0, 's02_5'], [48.4, 's02_8'], [50.4, 's02_6'], [56.0, 's02_7']],
  async vorbereiten(f) { f.aliens = f.spiel.aliens; },
  warten: [[57.6, async f => { if (f.spiel.raum.name !== 'deck' && f.spiel.raeume.includes('deck')) await f.spiel.wechseln('deck'); f.da = true; const m = f.spiel.raum.name === 'deck' && f.spiel.aliens?.darsteller; if (m) try { f.jaeger = await f.spiel.aliens.darsteller('jaeger'); } catch (e) { console.warn('Darsteller fehlt', e); } }]],
  async ende(f) { f.jaeger?.weg(); if (!f.da && f.spiel.raum.name !== 'deck' && f.spiel.raeume.includes('deck')) await f.spiel.wechseln('deck').catch(() => {}); },
  einstellungen: [
    // Nyx IV, davor die dunkle Station. Die Lumen zieht über die Kamera hinweg ins Bild.
    { ...L, dauer: 11.4, mm: 34, wackeln: .12, kam: [[0, [-64, 74, 432], [-26, 2, 0], {}], [1, [-50, 62, 398], [-10, 2, 0], {}]],
      bild(f, t) { const s = Math.max(0, t - .8); draussen(f, -54 + s * 2.2, 81 - s * 3.6, 446 - s * 13.5 - s * s * .15, [-.16, -.09, .05 - .01 * s]); const w = f.aussen; w.schatten(t < 4.4 ? w.lumen.position : v.set(0, 0, 0), t < 4.4 ? 14 : 95); triebwerke(f, .85, t); f.schwarz = rampe(t, 0, 2.6); } },
    // Neben dem Schiff her
    { ...L, dauer: 9.6, mm: 32, wackeln: .25, kam: [[0, [-17, 5.6, 270], [6, -.6, 226], {}], [1, [-12.5, 2.4, 236], [7, .6, 192], {}]],
      bild(f, t) { draussen(f, 1.5, 0, 252 - t * 3.7, [0, -.02, .035 * Math.sin(t * .5)]); const w = f.aussen; w.schatten(w.lumen.position, 14); triebwerke(f, .5 - .2 * rampe(t, 4, 8), t); scheinwerfer(f, 0, .35); } },
    // Scheinwerfer gleiten über dunkle Fenster, dann die aufgerissene Flanke
    { ...L, dauer: 10, mm: 27, wackeln: .3, kam: [[0, [8, 5.5, 97], [20, .5, 71], {}], [.5, [31, 5, 93], [39, .5, 61], {}], [1, [57, 8, 80], [50, -1, 45], {}]],
      bild(f, t, k) { draussen(f, 40, 30, 150); const w = f.aussen; w.lumen.visible = false; w.schatten(v.set(35, 0, 60), 48); const a = 1.42 - k * .72; w.lampe(0, [Math.cos(a) * 92, 7, Math.sin(a) * 92], 44, 360, 330, 270); w.lampe(1, [Math.cos(.8) * 64, 0, Math.sin(.8) * 64], 26, 60, 14, 2.5); } },
    // Andocken, von der Schleuse aus
    { ...L, dauer: 9, mm: 25, wackeln: .25, kam: [[0, [-19, 6.5, 91], [-.5, .1, 84.5], {}], [1, [-13.5, 3.6, 87.5], [0, 0, 81.5], {}]],
      bild(f, t) { const z = NAH + 15.5 * Math.pow(1 - rampe(t, -3.2, 7.6), 1.25); draussen(f, .5 * (1 - rampe(t, 0, 6)), .35 * (1 - rampe(t, 0, 6.6)), z, [0, 0, .05 * (1 - rampe(t, 0, 5))]); const w = f.aussen; w.schatten(v.set(0, 0, 88), 17); triebwerke(f, 0, t); scheinwerfer(f, 0, .16, 30); w.lampe(1, [0, 5.4, HAFEN - 1], 22, 34, 25, 14);
        if (t > 7.4) { f.stoss = .5 * Math.exp(-(t - 7.4) * 4); w.gas.position.set(0, 0, HAFEN); w.gas.userData.richtung.value.set(-1, .15, 0); w.gas.userData.tempo.value = 2.4; w.gas.userData.dauer.value = .4; w.gas.userData.breite.value = 1.2; w.gas.userData.gross.value = .7; w.gas.userData.hell.value = .6; w.gas.userData.alter.value = t - 7.4; }
        for (const [x, y, z2, a, b] of [[-1.8, .85, -6.6, 1.2, 1.5], [-1.8, .85, 5.1, 2.6, 2.8], [-1.8, .85, -6.6, 4.3, 4.6], [-1.8, .85, -6.6, 6, 6.2]]) if (t > a && t < b) { v.set(x - .5, y, z2).applyMatrix4(w.lumen.matrixWorld); w.lichter.an(v, .8, .9, 1, 1.1); } } },
    // Der Kragen reißt
    { ...L, dauer: 4.4, mm: 30, wackeln: .9, kam: [[0, [-8.4, 3.4, 83.6], [0, .2, HAFEN + .2], {}], [1, [-7.6, 2.5, 84], [0, .3, HAFEN + .7], {}]],
      bild(f, t) { const r = t - 1.5, zieh = r > 0 ? .25 * rampe(r, 0, .3) + .55 * rampe(r, 2.2, 5.6) : 0; draussen(f, .12 * zieh, .5 * zieh, NAH + zieh * 1.1, [.05 * zieh, -.035 * zieh, .07 * zieh]); const w = f.aussen; w.schatten(v.set(0, 0, 86), 14); triebwerke(f, .12 * rampe(r, 3, 5), t); const blitz = r > 0 ? Math.max(0, Math.sin(t * 37) * Math.sin(t * 53)) * Math.exp(-r * .5) : 0;
        w.lampe(0, [0, 5.4, HAFEN - 1], 20, 26, 19, 11); w.lampe(1, [-1.6, 1.4, HAFEN + .2], 14, 60 * blitz, 34 * blitz, 14 * blitz); w.lampe(2, [-4.5, -2.5, HAFEN - 2], 14, 22 * (.5 + .5 * Math.sin(t * 9)), 2, 1);
        if (r > 0) { f.stoss = Math.max(1.5 * Math.exp(-r * 2.6), .55 * Math.exp(-Math.max(0, r - 2.2) * 1.3) * +(r > 2.2), .1); const s = w.funken, g = w.gas; s.position.set(-.8, .9, HAFEN); s.userData.richtung.value.set(-.8, .55, -.25).normalize(); s.userData.tempo.value = 7; s.userData.dauer.value = 5; s.userData.breite.value = .9; s.userData.alter.value = r;
          g.position.set(-.5, .4, HAFEN); g.userData.richtung.value.set(-.8, .55, .1).normalize(); g.userData.tempo.value = 9; g.userData.dauer.value = 6; g.userData.breite.value = .32; g.userData.gross.value = 1; g.userData.hell.value = 3.2; g.userData.alter.value = r; } } },
    // Ein Stück des Kragens schlägt in den Bug: Kühlkreis 2 reißt auf. Daran stirbt später das Triebwerk.
    { ...L, dauer: 3.2, mm: 34, nah: .1, wackeln: .7, kam: [[0, [-4.5, 1.35, NAH - 7.4], [-1.85, .50, NAH - 5.7], {}], [1, [-3.9, .95, NAH - 6.9], [-1.9, .48, NAH - 5.55], {}]],
      bild(f, t) { const zieh = .25 + .3 * rampe(t, 0, 3.2); draussen(f, .12 * zieh, .5 * zieh, NAH + zieh * 1.1, [.05 * zieh, -.035 * zieh, .07 * zieh]); const w = f.aussen, a = t - .55, s = w.kuehl.splitter; w.kuehl.stelle(a > 0); w.schatten(v.set(0, 0, 86), 14); w.lampe(0, [-6, 3.4, NAH - 7.4], 16, 15, 14, 12.5); w.lampe(2, [-4.5, -2.5, HAFEN - 2], 14, 14 * (.5 + .5 * Math.sin(t * 9)), 1.4, .7);
        s.visible = true; if (a < 0) s.position.set(RISS[0] + a * 2.2, RISS[1] - a * 1.1, RISS[2] + a * 6.5); else s.position.set(RISS[0] - .2 - a * 1.7, RISS[1] + .1 + a * 1.0, RISS[2] + a * 1.9); s.rotation.set(t * 7, t * 4, t * 9);
        w.lumen.updateMatrixWorld(); v.set(RISS[0] - .1, RISS[1], RISS[2]).applyMatrix4(w.lumen.matrixWorld); w.lampe(1, v, 9, 0, 0, 0);
        if (a > 0) { f.stoss = 1.1 * Math.exp(-a * 3.5); const k = w.funken, g = w.gas; w.lampe(1, v, 9, 46 * Math.exp(-a * 9), 26 * Math.exp(-a * 9), 11 * Math.exp(-a * 9)); k.position.copy(v); k.userData.richtung.value.set(-.8, .5, .5).normalize(); k.userData.tempo.value = 4.5; k.userData.dauer.value = .5; k.userData.breite.value = 1.1; k.userData.gross.value = .45; k.userData.alter.value = a;
          g.position.copy(v); g.userData.richtung.value.set(-.75, .55, .15).normalize(); g.userData.tempo.value = 3.4; g.userData.dauer.value = 4; g.userData.breite.value = .3; g.userData.gross.value = .8; g.userData.hell.value = 7; g.userData.alter.value = a + .25; w.leck = true; } } },
    // Blick aus der Schleuse: Die Lumen treibt weg, das Tor schließt sich
    { ...L, dauer: 8.2, mm: 24, nah: .1, wackeln: .8, kam: [[0, [-.25, .1, 76.1], [.3, .2, 100], {}], [1, [.05, 0, 74.9], [.2, 0, 100], {}]],
      bild(f, t) { draussen(f, .5 + t * .28, .35 + t * .16, NAH + 2.4 + t * 1.0 + t * t * .22, [.03 + t * .012, -.05 - t * .02, .06 + t * .03]); const w = f.aussen; w.station.visible = false; w.tor.gruppe.visible = true; w.tor.gruppe.position.set(0, 0, 78.6); w.tor.gruppe.rotation.y = 0; w.tor.stelle(.0 + .16 * rampe(t, 2.4, 3) + .84 * rampe(t, 3.8, 6.1)); w.schatten(w.lumen.position, 14); triebwerke(f, 0, t); scheinwerfer(f, 0, .22, 34); w.lampe(3, [0, 2.6, 77.4], 9, 5, 4.4, 3.4); w.lampe(1, [-1.4, 1.7, 76.6], 7, 5.5 * (.55 + .45 * Math.sin(t * 9)), .5, .25); w.lampe(2, [1, -1.4, 76], 6, .5, .7, .9);
        const s = w.funken, g = w.gas; s.position.set(1.4, 1.6, 79.2); s.userData.richtung.value.set(-.5, -.3, .8).normalize(); s.userData.tempo.value = 3; s.userData.dauer.value = 5; s.userData.alter.value = t + .5; g.position.set(0, -1.6, 77.6); g.userData.richtung.value.set(0, .2, 1); g.userData.tempo.value = 7; g.userData.dauer.value = 3.6; g.userData.breite.value = .5; g.userData.gross.value = .8; g.userData.hell.value = .7; g.userData.alter.value = t + 1;
        if (t > 6 && t < 7) f.stoss = Math.exp(-(t - 6) * 6) * 1.2; f.schwarz = 1 - rampe(t, 6.7, 7.6); } },
    // Stille auf Deck C-07
    { ...RAUM, dauer: 7.6, mm: 24, blende: .004, wackeln: .3, kam: [[0, [-3.6, .42, 4.9], [-.2, 1.35, -1.5], { fokus: 5 }], [1, [-2.7, .62, 4.0], [.1, 1.45, -2], { fokus: 4.4 }]],
      bild(f, t) { f.schwarz = rampe(t, 1.8, 4.2) * (t < 2.4 ? 1 : 1); allgemein.strom.value = .32 + .2 * rampe(t, 3, 7); } },
    // Ein Schirm, den niemand mehr liest, dann reißt die Schärfe in die Tiefe
    { ...RAUM, dauer: 6.4, mm: 38, blende: .011, wackeln: .4, kam: [[0, [-3.0, 1.62, 5.2], [-5.0, 1.92, 2.0], { fokus: 3.3 }], [.55, [-2.95, 1.62, 5.0], [-4.95, 1.9, 1.7], { fokus: 3.2 }], [1, [-2.85, 1.62, 4.8], [-4.3, 1.75, .2], { fokus: 11 }]],
      bild(f, t) { allgemein.strom.value = .5; void t; } },
    // Das Flackern. Etwas steht da, wo eben noch Schatten war.
    { ...RAUM, dauer: 9.4, mm: 32, blende: .0035, wackeln: .4, kam: [[0, [.55, 1.35, 7.9], [-.1, 1.5, -3], { fokus: 8 }], [1, [.2, 1.5, 7.3], [0, 1.55, -3], { fokus: 9 }]],
      bild(f, t) { flackern(f, t); } },
    // Übergang in die Augen von Jona
    { ...RAUM, dauer: 3.4, mm: 30, blende: 0, wackeln: 0, weich: true, kam: [[0, [.2, 1.5, 7.3], [0, 1.55, -3], {}], [1, [0, 1.68, 6.9], [0, 1.4, -3], {}]],
      nachlauf(f, t, k) { const { ich } = f.spiel, q = rampe(k, 0, 1), x = ich.x, z = ich.z, h = 1.68 + (ich.hoehe || 0); f.kamera.position.set(.2 + (x - .2) * q, 1.5 + (h - 1.5) * q, 7.3 + (z - 7.3) * q); allgemein.strom.value = .5 + .5 * rampe(t, .4, 1.6); f.spiel.helm.intensity = f.vorher.helm * +(t > .9 && Math.sin(t * 40) > -.4 || t > 1.3); f.schwarz = 1; } },
  ],
  toene: [
    [.05, k => { k.flaeche([36.7, 55, 82.4], 40, { laut: .3, ein: 4, weg: 8, hell: [180, 420, 700, 260] }); k.flaeche([146.8, 174.6, 220, 329.6], 20, { laut: .10, ein: 6, weg: 7, hell: [260, 1100, 1500, 300] }); }],
    [.6, k => k.strom(90, 'lowpass', 6.6, { laut: .7, ein: 2, weg: 4, bis: 160 })], [2.5, k => k.piep(990, .035)], [6.6, k => k.strom(1700, 'bandpass', 5.4, { laut: .03, ein: .3, weg: .4, q: .6 })],
    [11.4, k => { k.schlag(.7, 38); k.strom(110, 'lowpass', 9.4, { laut: .5, ein: .4, weg: 2 }); }], [16, k => k.metall(.05, 210, 5)],
    [20.6, k => { k.flaeche([51.9, 77.8, 110, 116.5], 21, { laut: .2, ein: 4, weg: 6, hell: [200, 700, 900, 200] }); k.cluster(466, 10, { laut: .028, spann: 4 }); }], [27.6, k => { k.schlag(.8, 36); k.metall(.12, 62, 4, .4); }],
    [31, k => k.strom(120, 'lowpass', 8, { laut: .35, ein: .5, weg: 2 })], [32.2, k => k.stoss(3200, 'highpass', .06, .4, .1)], [33.6, k => k.stoss(3200, 'highpass', .05, .3, .1)], [35.3, k => k.stoss(3200, 'highpass', .06, .4, .1)], [37, k => k.stoss(3200, 'highpass', .04, .3, .1)],
    [38.4, k => { k.schlag(.9, 42); k.metall(.4, 78, 3); }], [38.9, k => k.metall(.2, 131, 1.6, -.4)], [39.2, k => k.metall(.2, 118, 1.6, .4)], [39.5, k => k.stoss(1800, 'highpass', .07, 1.6, .2)],
    [44.95, k => { k.schlag(1.1, 48); k.metall(.4, 160, 1.6, -.2); k.strom(3400, 'highpass', 12, { laut: .11, ein: .03, weg: 6, bis: 1900 }); }], [41.5, k => { k.schlag(1.1, 34); k.reissen(.42, 3, 66); k.metall(.45, 54, 3); k.strom(2600, 'highpass', 6.4, { laut: .075, ein: .05, weg: 2, bis: 1400 }); k.cluster(311, 9, { laut: .05, spann: 6 }); }], [43.7, k => { k.schlag(.9, 38); k.reissen(.36, 3.4, 84); }], [46.2, k => k.metall(.35, 71, 2.4, .3)],
    ...[42.5, 43.4, 44.2, 45, 45.7, 46.4, 47, 47.6, 48.2, 48.8, 49.4, 50].map(t => [t, k => k.herz(.42)]),
    [47.6, k => { k.strom(1500, 'highpass', 6, { laut: .10, ein: .1, weg: 3, bis: 500 }); k.atem(true, .12); }], [49.2, k => k.atem(false, .12)], [50, k => k.metall(.3, 96, 1.4)], [51.4, k => k.strom(300, 'bandpass', 2.4, { laut: .4, ein: .2, weg: .2, q: 2, bis: 520 })], [53.6, k => { k.schlag(1.2, 33); k.metall(.5, 49, 4); }], [54.4, k => k.stoss(900, 'lowpass', .2, 1.4, .5)],
    [55.4, k => k.strom(1500, 'bandpass', 2.6, { laut: .035, ein: .1, weg: .1, q: .6 })], [58, k => { k.flaeche([36.7, 38.9], 22, { laut: .34, ein: 5, weg: 5, hell: [120, 260, 200] }); k.atem(true, .09); }], [60, k => k.atem(false, .08)], [61, k => k.metall(.07, 330, 4, .5)], [63.6, k => k.klick(.08, -.5)], [64.6, k => k.metall(.06, 247, 5, -.5)],
    [67.4, k => k.cluster(740, 7.6, { laut: .045, spann: 7, ziel: 1 })], [69.7, k => k.stoss(600, 'bandpass', .1, .3, .6, { seite: .3, q: 3 })], [72.8, k => k.sog(2, .22)], [74.85, k => { k.schlag(1.3, 32); k.cluster(1240, 1.4, { laut: .12, spann: 1 }); k.stoss(3000, 'bandpass', .22, .5, .7, { q: 1.5 }); }], [77.5, k => k.atem(false, .13)], [79.4, k => k.klick(.25)],
  ],
};
function flackern(f, t) {
  // Dunkelphasen; in der dritten steht der Jäger vor dem Fenster, in der vierten ist er weg
  const aus = [[1.2, 1.5], [2.6, 3.1], [3.2, 3.32], [5.0, 5.75], [6.3, 7.4]], dunkel = aus.some(([a, b]) => t > a && t < b), z = Math.sin(t * 83) * Math.sin(t * 37);
  allgemein.strom.value = dunkel ? .035 + .05 * Math.max(0, z) : .5 + .06 * z; allgemein.flackern.value = dunkel ? .05 : 1; f.schwarz = 1;
  const j = f.jaeger; if (j) { const da = t > 5.0 && t < 7.15; if (!f.gestellt) { j.setze?.(-1.75, null, -4.9, .3); f.gestellt = true; } j.maul = 0; if (j.netz) j.netz.visible = da; if (da) j.schau?.(f.kamera.position); }
}
