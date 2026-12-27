// s03_glas: Etwas zieht außen über das Panoramafenster und horcht. Dann spricht hinter dir das Türschloss an. 35 Sekunden, Ende von Kapitel 2.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { Lichter } from './draussen.js';

const SIMS = 1.12, HALT = -1.92, AUSSEN = -9.78, v = new T.Vector3(), RAUM = { ort: 'raum' };
/** Führt fn einmal aus, sobald die Filmzeit t erreicht ist */
export const einmal = (f, name, wahr, fn) => { f.getan ||= {}; if (wahr && !f.getan[name]) { f.getan[name] = true; fn(); } };
export const s03 = {
  id: 's03_glas', zeilen: [[21.2, 's03_1'], [28.3, 's03_2']],
  async vorbereiten(f) {
    const { spiel } = f; f.jaeger = await spiel.aliens?.darsteller?.('jaeger'); if (f.jaeger) f.jaeger.boden = () => SIMS;
    f.leucht = new Lichter(6); f.leucht.mesh.userData.ohneSpiegel = true; spiel.raum.gruppe.add(f.leucht.mesh);
    f.lampe = new T.Mesh(new T.BoxGeometry(.03, .055, .54), new T.MeshBasicMaterial()); f.lampe.position.set(5.305, 2.61, 4.5); f.lampe.visible = false; f.lampe.userData.ohneSpiegel = true; spiel.raum.gruppe.add(f.lampe);
    // Abdruck auf der Scheibe: wo der Kopf lag und die Finger
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.lineCap = 'round';
    const fleck = (x, y, r, a) => { const q = g.createRadialGradient(x, y, r * .1, x, y, r); q.addColorStop(0, `rgba(200,225,235,${a})`); q.addColorStop(.7, `rgba(190,215,230,${a * .6})`); q.addColorStop(1, 'rgba(190,215,230,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    fleck(256, 120, 80, .5); fleck(262, 108, 44, .4);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = -1.57 + s * (.15 + i * .27), x = 256 + s * 128, y = 300, l = 150 - Math.abs(i - 1.6) * 16; for (let k = 0; k < 26; k++) { const q = k / 25; fleck(x + Math.cos(a) * l * q + s * q * q * 14, y + Math.sin(a) * l * q, 13 - q * 6, .22 + .2 * Math.sin(k * 1.9 + i) ** 2); } fleck(x, y, 34, .1); }
    f.spur = new T.Mesh(new T.PlaneGeometry(1.6, 1.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0 })); f.spur.position.set(HALT, 2.75, -9.2); f.spur.renderOrder = 3; f.spur.userData.ohneSpiegel = true; spiel.raum.gruppe.add(f.spur);
  },
  async ende(f) { f.jaeger?.weg(); for (const o of [f.leucht?.mesh, f.spur, f.lampe]) o?.parent?.remove(o); f.spur?.material.map.dispose(); f.spur?.material.dispose(); },
  einstellungen: [
    // Der Umriss zieht vor dem Planeten vorbei
    { ...RAUM, dauer: 9.4, mm: 30, blende: .0025, wackeln: .3, kam: [[0, [.6, 1.72, -1.4], [-1.2, 2.4, -9.2], { fokus: 8 }], [1, [-.5, 1.85, -3.6], [-1.5, 2.5, -9.2], { fokus: 6 }]],
      bild(f, t) { dunkel(f, t); f.schwarz = 1; const j = f.jaeger; if (!j) return; einmal(f, 'los', t > .4, () => { j.vier = .55; j.setze(4.6, SIMS, AUSSEN, -1.57); j.gehe(HALT, AUSSEN, .78); }); } },
    // Er hält an, genau gegenüber, und legt sich ans Glas
    { ...RAUM, dauer: 7, mm: 42, blende: .006, wackeln: .35, kam: [[0, [-1.45, 1.8, -4.7], [-1.9, 2.6, -9.2], { fokus: 4.9 }], [1, [-1.75, 1.95, -5.7], [-1.92, 2.85, -9.2], { fokus: 3.9 }]],
      bild(f, t) { dunkel(f, t + 9.4); const j = f.jaeger; if (!j) return; einmal(f, 'steh', true, () => { j.halt(); j.setze(HALT, SIMS, AUSSEN, -1.3); j.vier = 0; }); wende(j, -1.3, 0, rampe(t, .5, 2.6)); einmal(f, 'horch', t > 2.6, () => j.spiele('wittern')); if (t > 1) j.schau(v.set(HALT, 2.9, -6)); lehne(j, rampe(t, 2.8, 5.4)); } },
    // Ganz nah
    { ...RAUM, dauer: 4.2, mm: 60, blende: .012, wackeln: .5, kam: [[0, [-1.35, 2.75, -7.0], [-1.86, 3.1, -9.4], { fokus: 2.5 }], [1, [-1.5, 2.8, -7.25], [-1.88, 3.14, -9.4], { fokus: 2.3 }]],
      bild(f, t) { dunkel(f, t + 16.4); const j = f.jaeger; if (!j) return; lehne(j, 1); j.schau(v.set(-1.55, 2.95, -7)); j.kiefer = .5 * rampe(t, 1.2, 1.5) * (1 - rampe(t, 3.0, 3.3)); j.erregt = .4; f.spur.material.opacity = .28 * rampe(t, 1, 3); } },
    // Hinter dir spricht das Türschloss an
    { ...RAUM, dauer: 6.6, mm: 32, blende: .005, wackeln: .35, kam: [[0, [.7, 1.35, 2.7], [5.2, 1.75, 4.3], { fokus: 4.8 }], [1, [1.8, 1.45, 3.3], [5.2, 1.8, 4.4], { fokus: 3.6 }]],
      bild(f, t) { schloss(f, t); allgemein.strom.value = .5 + .03 * Math.sin(t * 5); } },
    // Der Gang ist leer
    { ...RAUM, dauer: 5.2, mm: 38, blende: .008, wackeln: .5, kam: [[0, [2.5, 1.7, 4.0], [5.6, 1.6, 4.48], { fokus: 3.1 }], [1, [3.9, 1.7, 4.0], [6.4, 1.55, 4.36], { fokus: 1.7 }]],
      bild(f, t) { schloss(f, t + 6.6); allgemein.strom.value = 1.3 * (1 - .85 * rampe(t, 2.2, 2.3) * (1 - rampe(t, 2.9, 3))); } },
    // Zurück zum Fenster: Nur der Abdruck ist noch da
    { ...RAUM, dauer: 4.2, mm: 36, blende: .006, wackeln: .5, weich: true, kam: [[0, [-1.3, 1.75, -4.4], [-1.8, 2.5, -9.2], { fokus: 4.6 }], [1, [-1.5, 1.85, -5.1], [-1.9, 2.7, -9.2], { fokus: 4 }]],
      bild(f, t) { dunkel(f, t); f.spur.material.opacity = .4; f.jaeger?.setze(0, -60, -40, 0); f.schwarz = 1 - rampe(t, 3.3, 4.1); } },
  ],
  toene: [
    [.05, k => { k.flaeche([36.7, 38.9, 55], 38, { laut: .3, ein: 4, weg: 6, hell: [120, 320, 260, 420, 160] }); k.atem(true, .09); }], [1.8, k => k.atem(false, .08)], [2.6, k => k.metall(.10, 71, 3, -.7)], [3.9, k => k.metall(.12, 66, 3, -.5)], [5.1, k => k.metall(.13, 74, 3, -.3)], [6.3, k => k.metall(.14, 63, 3, -.1)], [7.5, k => k.metall(.14, 69, 3, .1)], [4, k => k.cluster(622, 8, { laut: .03, spann: 5 })],
    [9.4, k => k.herz(.45)], [10.5, k => k.herz(.45)], [11.6, k => k.herz(.5)], [12.6, k => k.herz(.5)], [13.5, k => { k.herz(.5); k.metall(.16, 188, 2.2); }], [14.4, k => k.herz(.55)], [15.2, k => k.herz(.55)], [15, k => k.reissen(.05, 1.6, 180)],
    [16.4, k => { k.schlag(.7, 38); k.cluster(1046, 4.2, { laut: .05, spann: 6, ziel: 1 }); }], [17.6, k => { for (let i = 0; i < 7; i++) setTimeout(() => k.klick(.11 + i * .01, .2), i * i * 22); }], [19.2, k => k.klick(.16, .2)],
    [20.6, k => { k.schlag(.5, 50); k.piep(620, .06, .1); }], [20.85, k => k.piep(620, .06, .1)], [24.6, k => { k.piep(880, .07, .16); k.klick(.3, .4); }], [25.1, k => k.piep(1320, .06, .3)], [25.7, k => { k.metall(.4, 58, 3, .4); k.strom(260, 'bandpass', 1.6, { laut: .3, ein: .1, weg: .4, q: 2, bis: 420 }); }], [27.2, k => k.strom(500, 'lowpass', 5, { laut: .10, ein: 1, weg: 2 })],
    [29.4, k => k.klick(.12, .5)], [30.2, k => k.herz(.5)], [31.2, k => k.sog(1.2, .25)], [32.4, k => { k.schlag(1.1, 33); k.metall(.25, 49, 4); }], [34, k => k.atem(false, .12)],
  ],
};
function dunkel(f, t) { allgemein.strom.value = .2 + .02 * Math.sin(t * 47) * +(Math.sin(t * 2.7) > .4); allgemein.flackern.value = .3; f.leucht.leer(); f.leucht.fertig(); }
const wende = (j, a, b, k) => { j.drehung = a + (b - a) * k; }, lehne = (j, k) => { j.kipp = .10 * k; j.ort.z = AUSSEN + .16 * k; };
// Das Schloss: rot, dann zweimal Prüfen, dann grün. Die Lampe über der Tür ist gebacken, davor sitzt eine eigene.
function schloss(f, t) { const l = f.leucht; l.leer(); const gruen = t > 4.0, an = t < .5 ? 1 : t < 4 ? .06 + .94 * +(Math.sin(t * 16) > 0) : 1, c = gruen ? [.3, 3.6, 1.0] : [4.2 * an, .3 * an, .12 * an]; f.lampe.visible = true; f.lampe.material.color.setRGB(...c); l.an([5.26, 2.61, 4.5], ...c.map(x => x * .22), .5); l.fertig(); }
