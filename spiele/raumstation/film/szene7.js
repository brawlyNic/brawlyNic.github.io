// s07_wahrheit: Tag 212. Kaja nimmt ihre letzte Nachricht auf. Dann die Gegenwart, dieselbe Stelle, und ihre Stimme am Funk. 90 Sekunden, Mitte von Kapitel 6.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { Bau, wuerfeln } from './bau.js';
import { Figur } from './leute.js';
import { funkpult } from './requisiten.js';
import { buehne } from './ort.js';

// Bühne: Das Funkpult steht im Ursprung auf dem Tisch, Kaja sitzt davor und blickt nach -z. Hinter ihr (+z) liegt die Tür.
export const PLATZ = { raum: 'labor', ort: null, winkel: 0, tisch: .78 };      // ort: null = punkte.funk oder punkte.analyse des Raums
const H = PLATZ.tisch, SCHILD = .322, v = new T.Vector3(), E = { ort: 'raum', buehne: true };
function tuch(stoff) {               // Liegende Gestalt unter einem Tuch, Kopf bei -z
  const b = new Bau(), g = (x, y, z, a, c, r1, r2) => { const B = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], p = [x - a[0], y - a[1], z - a[2]], h = Math.max(0, Math.min(1, (p[0] * B[0] + p[1] * B[1] + p[2] * B[2]) / (B[0] ** 2 + B[1] ** 2 + B[2] ** 2))); return Math.hypot(p[0] - B[0] * h, p[1] - B[1] * h, p[2] - B[2] * h) - (r1 + (r2 - r1) * h); }, w = (a, c, k) => { const h = Math.max(k - Math.abs(a - c), 0) / k; return Math.min(a, c) - h * h * k * .25; };
  b.stil({ f: '#7f8480', tafel: 0, rau: .95, met: 0 }); b.sdf((x, y, z) => { let d = g(x, y, z, [0, .10, -.76], [0, .11, -.72], .115, .11); d = w(d, g(x, y, z, [-.17, .09, -.46], [.17, .09, -.46], .11, .11), .22); d = w(d, g(x, y, z, [0, .10, -.4], [0, .10, .05], .17, .15), .18); for (const s of [-1, 1]) { d = w(d, g(x, y, z, [s * .09, .09, .05], [s * .10, .08, .78], .10, .065), .14); d = w(d, g(x, y, z, [s * .10, .08, .80], [s * .11, .17, .84], .05, .045), .08); } d = w(d, Math.max(Math.abs(x) - .36, Math.abs(z) - .98, Math.abs(y) - .024), .16);
    return d + .007 * Math.sin(x * 34 + Math.sin(z * 7) * 2.4) * Math.sin(z * 9 + x * 5) + .004 * Math.sin(z * 41 + x * 23); }, [-.44, -.05, -1.05], [.44, .34, 1.05], .024); return b.netz(stoff);
}
function schild() { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#c9ccc6'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#c8551c'; g.fillRect(0, 0, 22, 160); g.fillStyle = '#1b2022'; g.font = '700 74px Saira, sans-serif'; g.fillText('K. VOSS', 52, 86); g.font = '500 34px Saira, sans-serif'; g.fillText('TECHNIK, DECK C', 54, 134); const z = wuerfeln(8); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(60,50,40,${z(.1, .5)})`; g.lineWidth = z(.6, 2.4); const x = z(0, 512), y = z(0, 160); g.beginPath(); g.moveTo(x, y); g.lineTo(x + z(-60, 60), y + z(-14, 14)); g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(.10, .031), new T.MeshStandardMaterial({ map: t, roughness: .4 })); }

export const s07 = {
  id: 's07_wahrheit', stimmen: ['s06_2'],
  zeilen: [[3.6, 's07_1'], [9.4, 's07_2'], [15.4, 's07_3'], [30.4, 's07_4'], [37.4, 's07_5'], [44.4, 's07_6'], [83.6, 's07_7']],
  async vorbereiten(f) {
    const s = f.spiel, p = s.raum.punkte, o = PLATZ.ort || p.funk || p.analyse || [0, 0, 0], b = f.b = buehne(f, [o[0], s.raum.boden(o[0], o[2]), o[2]], PLATZ.winkel); const k = f.kaja = new Figur('kaja', 'sitzt', b.stoff); b.dazu(k.gruppe, 0, 0, .74, Math.PI);
    f.pult = funkpult(b.stoff); b.dazu(f.pult.gruppe, 0, H, -.05); f.tuch = b.dazu(tuch(b.stoff), 1.25, .74, .75); f.schild = b.dazu(schild(), 1.17, .74 + .3, .32);
    const m = new Bau(); m.stil({ f: '#3a4043', tafel: .3, met: .5 }); m.kasten(0, H - .02, .02, 1.3, .04, .62, .01); for (const x of [-.6, .6]) m.kasten(x, H / 2 - .02, .02, .05, H - .04, .56, .01); m.stil({ f: '#24292c', tafel: 0, rau: .8 }); m.kasten(0, .43, .74, .42, .06, .42, .03); m.kasten(0, .21, .74, .06, .40, .06); m.kasten(0, .02, .74, .5, .04, .5, .01); m.stil({ f: '#8d9290', tafel: .3, met: .4 }); m.kasten(1.25, .70, .75, .82, .06, 2.1, .02); for (const z of [-.1, 1.6]) m.kasten(1.25, .34, z, .7, .66, .06, .01); b.dazu(m.netz(b.stoff)); b.fertig();
  },
  async ende(f) { f.b?.weg(); },
  einstellungen: [
    // Tag 212: Kaja von hinten am Funkgerät
    { ...E, dauer: 14.6, mm: 32, blende: .006, wackeln: .5, kam: [[0, [.95, 1.42, 2.75], [.02, 1.0, 0], { fokus: 2.2 }], [1, [.42, 1.28, 1.72], [.0, 1.0, 0], { fokus: 1.15 }]], bild(f, t) { damals(f); f.schwarz = rampe(t, .3, 2.6); } },
    // Der Schirm, ihre Hand am Regler
    { ...E, dauer: 5, mm: 55, blende: .010, wackeln: .5, kam: [[0, [.34, 1.16, .62], [-.05, .98, .08], { fokus: .62 }], [1, [.28, 1.13, .56], [-.04, .98, .08], { fokus: .56 }]], bild(f) { damals(f); } },
    // Sie hält inne. Draußen spricht jemand mit ihrer eigenen Stimme.
    { ...E, dauer: 9.4, mm: 45, blende: .009, wackeln: .4, kam: [[0, [-.62, 1.24, 1.55], [.03, 1.09, .5], { fokus: 1.0 }], [1, [-.52, 1.22, 1.38], [.03, 1.10, .5], { fokus: .85 }]], bild(f, t) { damals(f, rampe(t, 2.6, 3.8)); f.stoss = .5 * Math.exp(-Math.max(0, t - 5.6) * 3) * +(t > 5.6); } },
    // Sie redet zu Ende
    { ...E, dauer: 9.6, mm: 50, blende: .009, wackeln: .5, kam: [[0, [.52, 1.22, 1.35], [-.02, 1.07, .3], { fokus: .85 }], [1, [.40, 1.20, 1.18], [-.02, 1.07, .3], { fokus: .70 }]], bild(f, t) { damals(f, 1 - rampe(t, .2, 1)); } },
    // Ihr Namensschild liegt auf dem Tisch, ihre Hand daneben
    { ...E, dauer: 10.4, mm: 50, blende: .012, wackeln: .5, kam: [[0, [.46, 1.06, .62], [.24, H, .24], { fokus: .52 }], [1, [.38, 1.02, .54], [.24, H, .23], { fokus: .43 }]], bild(f, t) { damals(f, 0, true); const q = rampe(t, 2.2, 4.4), z = Math.sin(t * 19) * .0012; f.kaja.greife(0, v.set(.40 - .075 * q + z, H + .026 + .02 * Math.sin(q * 3.14), .46 - .10 * q), { dreh: [-1.5, 3.14, .1 + .35 * q] }); f.scheinwerfer(f.b.a(-.25, 1.5, .1), f.b.a(.24, H, .27), [.55, .95, 1], 2.6, .7); f.stoss = .35 * Math.exp(-Math.max(0, t - 3.4) * 3) * +(t > 3.4); } },
    // Senden. Der Balken bleibt hängen.
    { ...E, dauer: 12.4, mm: 48, blende: .008, wackeln: .5, kam: [[0, [.12, 1.06, .56], [-.06, 1.0, .08], { fokus: .52 }], [1, [-.02, 1.03, .42], [-.07, 1.0, .08], { fokus: .36 }]], bild(f, t) { damals(f); f.kaja.greife(1, v.set(.14 + .1 * rampe(t, 1.4, 2.6), .93 - .05 * rampe(t, .7, 1.0) + .04 * rampe(t, 1.4, 2), .52 - .1 * rampe(t, 1.4, 2.6)), { dreh: [-1.0, 3.14, 0] }); f.schwarz = t > 11.6 ? 0 : 1; } },
    // Heute: dieselbe Stelle, leer. Unter dem Tuch liegt jemand.
    { ...E, dauer: 16.6, mm: 32, blende: .006, wackeln: .3, kam: [[0, [-.55, 1.35, 2.1], [.05, .95, 0], { fokus: 2.1 }], [.45, [-.25, 1.40, 2.0], [.75, .85, .5], { fokus: 1.7 }], [1, [.62, 1.42, 1.15], [1.2, .92, .30], { fokus: 1.1 }]], bild(f, t) { heute(f); f.schwarz = rampe(t, .6, 3.2); } },
    // Das Namensschild. Stille. Dann knackt dein Funkgerät.
    { ...E, dauer: 12, mm: 58, blende: .012, wackeln: .3, kam: [[0, [1.04, 1.42, .74], [1.17, 1.04, .33], { fokus: .57 }], [1, [1.08, 1.33, .64], [1.17, 1.04, .33], { fokus: .44 }]], bild(f, t) { heute(f); f.schwarz = t > 10.6 ? 0 : 1; } },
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
  const g = f.t, k = f.kaja, b = f.b; k.gruppe.visible = true; f.tuch.visible = false; f.schild.visible = true; f.schild.position.set(.23, H + .003, .24); f.schild.rotation.set(-Math.PI / 2, 0, .12); f.pult.schirm.visible = true; const send = g > 49.9 ? Math.min(.72, (g - 49.9) * .16 * (1 + .4 * Math.sin(g * 5))) : 0; f.pult.bild(send, { pegel: f.pegel, t: g, fehler: +(g > 55) });
  const an = .9 + .1 * Math.sin(g * 31) * +(Math.sin(g * 1.3) > .7); allgemein.strom.value = .42 * an; k.kopf.rotation.set(.16 - .1 * horcht + .02 * Math.sin(g * 1.1) + f.pegel * .03, 1.15 * horcht + .05 * Math.sin(g * .53), .04 * Math.sin(g * .7), 'YXZ'); if (!amTisch) k.greife(0, v.set(.17, H + .05, .50), { dreh: [-1.4, 3.14, -.1] }); if (g < 49) k.greife(1, v.set(-.15, H + .05, .46), { dreh: [-1.4, 3.14, .1] });
  f.scheinwerfer(b.a(.1, 1.12, .1), b.a(0, 1.12, .9), [.42, .95, 1], 1.5 * an * (.8 + .4 * f.pegel), 1.1);
}
function heute(f) { const g = f.t; f.kaja.gruppe.visible = false; f.tuch.visible = f.schild.visible = true; f.schild.position.set(1.17, .74 + SCHILD, .33); f.schild.rotation.set(-1.5, .05, .08); f.pult.schirm.visible = false; allgemein.strom.value = .42 + .02 * Math.sin(g); f.scheinwerfer(f.b.a(.3, 2.5, 1.3), f.b.a(1.15, .8, .45), [.85, .94, 1], 9, .42); }
