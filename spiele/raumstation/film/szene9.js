// s09_kurs: Die Bahntriebwerke zünden, die Station kippt, Nyx IV steigt ins Fenster. 45 Sekunden, Ende von Kapitel 8 auf dem Deck.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { BAHNDUESEN, Lichter } from './draussen.js';
import { triebwerke } from './szene2.js';
import { wuerfeln } from './bau.js';

const v = new T.Vector3(), u = new T.Vector3();
export function bahnbrand(f, kraft, t, lang = 70) {
  const w = f.aussen; w.station.updateMatrixWorld();
  for (const [x, z] of BAHNDUESEN) { const q = kraft * (.94 + .06 * Math.sin(t * 51 + x)); if (q < .02) continue; v.set(x, -45.5, z).applyMatrix4(w.station.matrixWorld); u.set(x * 1.12, -45 - lang * q, z * 1.12).applyMatrix4(w.station.matrixWorld); w.streifen.an(v, u, 3.4, 9, 1.0 * q, 2.4 * q, 5.4 * q); w.lichter.an(v, 1.4 * q, 3.2 * q, 6.4 * q, 11); }
}
const nur = (f, o = {}) => { const w = f.aussen; for (const k of ['station', 'lumen', 'truemmer']) w[k].visible = !!o[k]; w.cockpit.gruppe.visible = w.tor.gruppe.visible = false; };
// Der Himmel hinter dem Panoramafenster: k = 0 wie im Spiel, 1 = Nyx IV füllt alles
function himmel(f, k) { const g = f.himmel; if (!g) return; g.position.set(27 * k, 21 * k, 40 * k); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); }
function lose(f, t) {              // Trümmer rutschen, dann heben sie ab
  const kipp = rampe(t, 1.2, 6);
  for (const s of f.lose) { const a = Math.max(0, t - s.ab), rutsch = kipp * kipp * s.zug; s.m.position.set(s.x + rutsch * .35, s.y + Math.pow(a, 1.6) * .16 * s.hub, s.z - rutsch); s.m.rotation.set(s.r[0] + a * s.d[0], s.r[1] + rutsch * .4 + a * s.d[1], s.r[2] + a * s.d[2]); s.m.visible = true; }
}
const RAUM = { ort: 'raum' }, L = { ort: 'draussen', nah: .5 };
export const s09 = {
  id: 's09_kurs', zeilen: [[12.2, 's09_1'], [24.4, 's09_2'], [36.4, 's09_3']],
  async vorbereiten(f) {
    const g = f.spiel.raum.gruppe, z = wuerfeln(909); g.traverse(o => { if (o.material?.uniforms?.bild && o.geometry?.type === 'SphereGeometry') { let p = o; while (p.parent !== g) p = p.parent; f.himmel = p; } });
    f.los = new T.Group(); g.add(f.los); f.lose = []; const stoffe = ['#8d9290', '#c3c7c4', '#3a4043', '#c8551c', '#e6e2d6'].map((c, i) => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .5 + i * .07, metalness: i < 3 ? .5 : .05 }));
    for (let i = 0; i < 46; i++) { const p = z(), geo = p < .35 ? new T.BoxGeometry(z(.1, .42), z(.01, .03), z(.1, .34)) : p < .6 ? new T.CylinderGeometry(z(.012, .03), .02, z(.05, .2), 8) : p < .8 ? new T.IcosahedronGeometry(z(.02, .06), 0) : new T.BoxGeometry(z(.12, .2), .004, z(.17, .29)); const m = new T.Mesh(geo, stoffe[p >= .8 ? 4 : z(0, 4) | 0]); f.los.add(m); let x = z(-4.2, 4.2), zz = z(-3.2, 7); if (Math.hypot(x, zz) < 1.6) x += 2.4 * Math.sign(x || 1); f.lose.push({ m, x, y: .03, z: zz, r: [0, z(0, 6), 0], d: [z(-.7, .7), z(-.5, .5), z(-.7, .7)], ab: z(4.2, 9), hub: z(.5, 1.5), zug: z(.4, 1.8) }); }
    const anker = new T.Object3D(); anker.position.set(2.2, 0, 4); f.los.add(anker); stoffe.forEach(s => s.emissive.copy(s.color).multiplyScalar(.05)); f.dunkelLos = f.spiel.beleuchte?.(f.los, { anker, hoehe: 1.4 }); f.nachher = new Lichter(6); f.nachher.mesh.userData.ohneSpiegel = true; g.add(f.nachher.mesh);
  },
  async ende(f) { himmel(f, 1); f.dunkelLos?.(); f.lose?.forEach(s => s.m.geometry.dispose()); for (const o of [f.los, f.nachher?.mesh]) o?.parent?.remove(o); },
  einstellungen: [
    // Tief unten zünden die Bahntriebwerke
    { ...L, dauer: 8.4, mm: 24, wackeln: .5, kam: [[0, [-44, -66, 52], [0, -36, 0], {}], [1, [-50, -72, 58], [0, -34, 0], {}]],
      bild(f, t) { nur(f, { station: 1, truemmer: 1 }); const w = f.aussen, k = t < 2.2 ? .12 * rampe(t, 1, 1.2) * +(Math.sin(t * 44) > .1) : .3 + .7 * rampe(t, 2.2, 3.4); w.schatten(v.set(0, -30, 0), 62); bahnbrand(f, k, t); w.lampe(0, [0, -58, 0], 120, 900 * k, 2100 * k, 4200 * k); w.lampe(1, [0, -80, 0], 140, 300 * k, 800 * k, 1700 * k); f.stoss = .5 * Math.exp(-Math.max(0, t - 2.2) * 1.2) * +(t > 2.2) + .12 * k; f.schwarz = rampe(t, 0, .5); } },
    // Deck: Alles vibriert, Nyx IV steigt ins Fenster
    { ...RAUM, dauer: 10.2, mm: 24, blende: .003, wackeln: .5, kam: [[0, [-1.9, .75, 6.6], [0, 1.6, -4], { fokus: 7, rolle: 0 }], [1, [-1.2, 1.0, 4.9], [.1, 1.9, -5], { fokus: 7, rolle: .16 }]],
      bild(f, t) { himmel(f, rampe(t, -1, 13)); lose(f, t); f.stoss = .22 + .12 * Math.sin(t * 2.1); allgemein.strom.value = .55 + .1 * Math.sin(t * 47) * +(Math.sin(t * 3.7) > .5); f.schwarz = 1; } },
    // Lose Teile rutschen und heben ab
    { ...RAUM, dauer: 7, mm: 40, blende: .010, wackeln: .5, kam: [[0, [2.9, .32, 6.3], [.6, .55, .5], { fokus: 2.6, rolle: .14 }], [1, [2.5, .5, 5.9], [.4, 1.0, .5], { fokus: 3, rolle: .2 }]],
      bild(f, t) { himmel(f, rampe(t + 10.2, -1, 13)); lose(f, t + 6.4); f.stoss = .16; allgemein.strom.value = .5; } },
    // Von außen: Erebos fällt auf den Planeten zu
    { ...L, dauer: 9.2, mm: 32, wackeln: .15, kam: [[0, [-150, 128, 300], [6, -6, 0], { rolle: -.05 }], [1, [-168, 120, 268], [12, -26, 0], { rolle: -.12 }]],
      bild(f, t) { nur(f, { station: 1 }); const w = f.aussen; w.himmel(200, -520, 250, 17); w.station.rotation.set(-.34 - t * .012, 0, .30 + t * .016); w.station.position.set(0, -t * 1.6, 0); w.station.updateMatrixWorld(); w.schatten(w.station.position, 100); bahnbrand(f, 1, t, 95); const s = w.lumen; s.visible = true; s.position.set(-96 + t * 1.2, 34 - t * 1.4, 142 - t * 9); s.rotation.set(-.12, -.3, .1); triebwerke(f, .9, t); } },
    // Am Rand ein Licht: die Lumen auf dem Weg zum Hangar
    { ...RAUM, dauer: 10.6, mm: 28, blende: .003, wackeln: .5, kam: [[0, [2.9, 1.3, 2.4], [-.2, 2.2, -8], { fokus: 9, rolle: .2 }], [1, [2.3, 1.5, .5], [-.5, 2.4, -8], { fokus: 9, rolle: .1 }]],
      bild(f, t) { himmel(f, 1); lose(f, t + 9); f.stoss = .2 - .1 * rampe(t, 6, 10); allgemein.strom.value = .42; const l = f.nachher; l.leer(); const q = t / 10.6; v.set(-4.6 + q * 7.4, 2.5 + q * 1.1, -11.2); l.an(v, 2.5, 6, 12, .26); l.an([v.x - .1, v.y - .01, v.z], 1.2, 3, 7, .2); l.an([v.x + .12, v.y + .02, v.z], 5, 4.6, 4, .1); if (Math.sin(t * 6) > .4) l.an([v.x + .03, v.y + .07, v.z], 8, .8, .4, .08); l.fertig(); f.schwarz = 1 - rampe(t, 9.4, 10.5); } },
  ],
  toene: [
    [.05, k => { k.flaeche([36.7, 55, 73.4], 46, { laut: .3, ein: 2, weg: 6, hell: [160, 500, 900, 500, 200] }); k.klick(.2); }], [1, k => k.stoss(300, 'lowpass', .3, .4, .5)], [1.5, k => k.stoss(300, 'lowpass', .3, .4, .5)],
    [2.2, k => { k.schlag(1.2, 32); k.strom(75, 'lowpass', 43, { laut: 1.1, ein: .5, weg: 5, bis: 130 }); k.strom(420, 'bandpass', 7, { laut: .16, ein: .3, weg: 1 }); }], [8.4, k => { k.metall(.3, 47, 5); k.reissen(.16, 5, 41); }],
    [10.5, k => k.flaeche([146.8, 174.6, 220, 293.7], 20, { laut: .12, ein: 6, weg: 6, hell: [300, 1300, 1700, 400] })], [13.5, k => k.metall(.2, 61, 4, .5)], [16.2, k => k.metall(.2, 83, 4, -.5)], [18.8, k => { for (let i = 0; i < 6; i++) k.stoss(1600 + i * 330, 'bandpass', .05, .08 + i * .03, .5, { q: 3, seite: i / 3 - 1 }); }], [21, k => k.metall(.12, 190, 3, .3)],
    [25.6, k => { k.schlag(1.1, 34); k.flaeche([73.4, 87.3, 110, 146.8, 220], 19, { laut: .22, ein: 1.5, weg: 7, hell: [500, 1700, 900, 300] }); }], [30, k => k.cluster(440, 6, { laut: .03 })], [34.8, k => k.reissen(.12, 4, 49)], [40, k => k.metall(.22, 52, 5)],
  ],
};
