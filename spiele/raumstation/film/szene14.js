// s14_himmel: Der große Rest von Erebos schlägt hinter dem Horizont ein. Dann kommt der Schall, und etwas antwortet. 41 Sekunden, Ende von Kapitel 12.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { Figur, raumstoff } from './leute.js';
import { NYX, hoehe, nyx } from './nyx.js';
import { tafel } from './requisiten.js';

const B = (x, y, z) => [NYX.x + x, NYX.y + y, NYX.z + z], L = { ort: 'draussen', nah: .1 }, N0 = new T.Vector3(-.32, 0, -.95).normalize();
const EIN = 9.4, SCHALL = 21.4;          // Sekunden: Einschlag, Ankunft des Schalls
const GRAT = [-54, 0, -84];
/** Licht des Einschlags über dem Horizont, 0..1 */
const blitz = t => t < EIN ? .10 * rampe(t, 2, EIN) : Math.exp(-(t - EIN) * .9) + .34 * Math.exp(-(t - EIN) * .07);
function grund(f, o) { const w = f.aussen; for (const k of ['station', 'lumen', 'truemmer']) w[k].visible = false; w.cockpit.gruppe.visible = w.tor.gruppe.visible = w.all.gruppe.visible = false; f.nyx.an(f.t, { schnee: .5, dicht: .0017, ...o }); f.nyx.u.brand.value.set(N0.x, N0.y, N0.z, blitz(f.t)); f.menschen.visible = false; if (f.koloss) f.koloss.visible = false; const s = f.t - SCHALL; if (s > 0) f.stoss = 1.7 * Math.exp(-s * 1.5) + .12 * Math.exp(-s * .3); return w; }
function fall(f) {      // Erebos: ein großer Brocken mit Schweif, dazu Splitter
  const w = f.aussen, t = f.t; for (let i = 0; i < 9; i++) { const r = x => { const q = Math.sin((i + 1) * x) * 43758.5; return q - Math.floor(q); }, g = i ? .16 + .3 * r(3.3) : 1, zu = i ? EIN - 1.6 + r(9.1) * 4 : EIN, k = Math.min(1, t / zu); if (t > zu) continue; const X = N0.x * 2600 - 900 * (1 - k) + (i ? (r(5.5) - .5) * 700 : 0), Y = 1050 * (1 - k * k) + (i ? r(8.8) * 160 * (1 - k) : 0) + 60, Z = N0.z * 2600; w.streifen.an(B(X, Y, Z), B(X - 420 * g, Y + 330 * g, Z), 26 * g, 5, 5 * g, 2 * g, .6 * g); w.lichter.an(B(X, Y, Z), 9 * g, 5 * g, 2.4 * g, 110 * g); }
}
export const s14 = {
  id: 's14_himmel', zeilen: [[13.6, 's14_1']],
  async vorbereiten(f) {
    f.nyx = f.aussen.nyx = nyx(); const S = f.aussen.szene; S.add(f.nyx.gruppe); const g = f.menschen = new T.Group(), st = f.stoff = raumstoff(); f.edda = new Figur('edda', 'steht', st); f.tafel = tafel(st, ['DAS WAR', 'KEIN ECHO.']); g.add(f.edda.gruppe, f.tafel.brett); f.tafel.hand.visible = false;
    f.edda.gruppe.rotation.y = Math.PI + .35; f.edda.gruppe.position.set(0, 0, 0); g.position.set(...B(2, hoehe(2, 40), 40)); f.amb = new T.HemisphereLight(0x8fb4d8, 0x5f7f9a, .55); f.key = new T.DirectionalLight(0xffa060, 1); f.key.position.set(N0.x * 50, 9, N0.z * 50); f.tl = f.key.target; f.schnee = new T.DirectionalLight(0xa9cbe6, 1.5); f.schnee.position.set(-6, 1.5, 6); g.add(f.schnee, f.schnee.target, f.amb, f.key, f.tl); S.add(g); f.menschen.visible = false;
    // Der Koloss steht nur als Umriss auf dem Grat
    try { const k = f.riese = await f.spiel.aliens?.darsteller?.('koloss'); if (k?.netz) { f.koloss = new T.Group(); f.heim = k.netz.parent; k.boden = () => 0; k.setze(0, 0, 0, 0); f.koloss.add(k.netz); f.koloss.position.set(...B(GRAT[0], hoehe(GRAT[0], GRAT[2]) - .3, GRAT[2])); S.add(f.koloss); } } catch (e) { console.info('Koloss fehlt noch', e?.message); }
  },
  async ende(f) { if (f.riese) { f.heim?.add(f.riese.netz); f.riese.weg(); } f.nyx?.aus(); f.menschen?.traverse(o => o.geometry?.dispose()); },
  einstellungen: [
    // Ein Licht zieht über den Himmel und verschwindet hinter dem Horizont
    { ...L, dauer: 13, mm: 24, wackeln: .25, kam: [[0, B(4.4, hoehe(4, 47) + 1.55, 47), B(-26, 22, -40), {}], [1, B(3.6, hoehe(4, 45) + 1.6, 45), B(-26, 9, -40), {}]],
      bild(f, t) { grund(f); fall(f); mensch(f, .2); f.schwarz = rampe(t, 0, 1.4); } },
    // Auf dem Grat steht ein Koloss und sieht in dieselbe Richtung
    { ...L, dauer: 8.4, mm: 62, wackeln: .3, kam: [[0, B(-34, hoehe(-34, -40) + 2, -40), B(GRAT[0], hoehe(GRAT[0], GRAT[2]) + 3.6, GRAT[2]), {}], [1, B(-35, hoehe(-35, -42) + 2.2, -42), B(GRAT[0], hoehe(GRAT[0], GRAT[2]) + 3.2, GRAT[2]), {}]],
      bild(f) { grund(f); koloss(f, 0); } },
    // Der Schall ist da: Schnee springt vom Boden
    { ...L, dauer: 7, mm: 26, wackeln: .5, kam: [[0, B(-3, hoehe(-3, 30) + .5, 30), B(-22, hoehe(-20, -30) + 4, -40), {}], [1, B(-3, hoehe(-3, 31) + .7, 31), B(-22, hoehe(-20, -30) + 4, -40), {}]],
      bild(f, t) { grund(f, { schnee: 1 }); const S = f.nyx.staub, a = f.t - SCHALL; if (a > 0) { S.von.value.set(-14, hoehe(-10, -40), -60); S.bis.value.set(-4, hoehe(-4, 26), 22); S.alter.value = a; S.dauer.value = .55; S.gross.value = 3.4; S.wurf.value = 5; S.quer.value = 3.4; S.deckt.value = .6; } koloss(f, Math.max(0, t - 1.8)); } },
    // Dann antwortet etwas aus der Tiefe. Edda hält die Tafel hoch.
    { ...L, dauer: 12.6, mm: 38, wackeln: .35, kam: [[0, B(-.5, hoehe(2, 40) + 1.46, 41.6), B(1.95, hoehe(2, 40) + 1.37, 40), {}], [1, B(.35, hoehe(2, 40) + 1.44, 41.15), B(1.9, hoehe(2, 40) + 1.39, 40.1), {}]],
      bild(f, t) { const w = grund(f); void w; mensch(f, 1.15, rampe(t, 3.4, 5.2)); f.stoss = Math.max(f.stoss, .7 * Math.exp(-Math.max(0, t - 1) * 1.4) * +(t > 1)); f.schwarz = 1 - rampe(t, 11, 12.4); } },
  ],
  toene: [
    [.05, k => { k.strom(420, 'bandpass', 41, { laut: .10, ein: 2, weg: 3, q: 1.4, bis: 300 }); k.flaeche([55, 82.4, 110, 164.8], 22, { laut: .16, ein: 6, weg: 3, hell: [200, 900, 1500, 300] }); }], [EIN, k => k.flaeche([146.8, 220, 277.2, 329.6], 12, { laut: .09, ein: .4, weg: 8, hell: [1800, 900, 300], art: 'triangle' })], [15, k => k.atem(true, .08)], [17, k => k.atem(false, .07)],
    [SCHALL, k => { k.schlag(1.8, 24); k.strom(200, 'lowpass', 9, { laut: 1.2, ein: .02, weg: 8.6, bis: 50 }); k.metall(.24, 220, 8); k.metall(.18, 331, 9, .6); k.metall(.18, 277, 9, -.6); }], [SCHALL + 1.2, k => k.schlag(1.2, 28)], [24, k => { k.metall(.12, 440, 9, .4); k.cluster(660, 6, { laut: .02, spann: 2 }); }],
    [29.4, k => { k.schlag(1.6, 20); k.strom(110, 'lowpass', 7, { laut: 1, ein: .4, weg: 5, bis: 45 }); k.metall(.3, 82, 7); k.flaeche([36.7, 38.9, 55], 11, { laut: .3, ein: .5, weg: 6, hell: [110, 420, 120] }); }], [33, k => k.herz(.4)], [34.1, k => k.herz(.4)], [35.2, k => k.herz(.4)],
  ],
};
function koloss(f, flucht) { const k = f.koloss; if (!k) return; k.visible = true; k.rotation.y = Math.atan2(N0.x, N0.z) + 1.9 * rampe(flucht, 0, 1.6); k.position.set(...B(GRAT[0] - 9 * Math.max(0, flucht - 1.4), hoehe(GRAT[0] - 9 * Math.max(0, flucht - 1.4), GRAT[2]) - .3, GRAT[2])); }
function mensch(f, dreh, hoch = 0) { f.menschen.visible = true; const l = blitz(f.t), e = f.edda, b = f.tafel.brett; f.key.intensity = .5 + 9 * l; f.amb.intensity = 2.6; f.stoff.userData.lid.value = +(f.t % 4.1 < .14); e.gruppe.rotation.y = Math.PI + dreh * 1.75 + .3; e.kopf.rotation.set(.05 - .12 * hoch, .3 * Math.sin(f.t * .4), 0, 'YXZ'); b.visible = hoch > .01; f.tafel.schreiber.bis(1); f.tafel.hell.value = .5; if (b.visible) { b.rotation.set(-.18, 0, 0); b.position.set(0, .86 + .30 * hoch, .40); if (b.parent !== e.gruppe) e.gruppe.add(b); e.greife(0, new T.Vector3(.225, .80 + .30 * hoch, .39), { dreh: [-2.8, 0, 0] }); e.greife(1, new T.Vector3(-.225, .80 + .30 * hoch, .39), { dreh: [-2.8, 0, 0] }); } }
