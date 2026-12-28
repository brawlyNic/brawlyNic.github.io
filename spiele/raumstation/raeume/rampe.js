// Startrampe: Rückkehrkapsel im Flutlicht, Morgenrot nach dem Sturm. Module, Zellen und Leitung sieht man arbeiten.
import { fernturm } from '../himmel.js';
import { gebiet } from '../draussen.js';

let turm, weit;
export default gebiet({
  titel: 'Startrampe', untertitel: 'Eine Kapsel, drei Plätze', berge: { berge: 70, nah: 74, saat: 23 },
  fassungen: { '': {
    himmel: { sonne: [.62, .10, -.76], sonnenfarbe: [2.6, 1.0, .42], horizont: [.24, .21, .27], zenit: [.022, .042, .10], glut: [.85, .30, .12], wolken: .5, wolkenfarbe: [.10, .11, .16], sterne: .8, ring: .9, polar: .06 }, schnee: .3, wind: [2.2, 1.4], wehen: .2, luft: .6, laut: 1.4 } },
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich; turm = fernturm(p.turm); raum.gruppe.add(turm.gruppe); weit = {};
    // Die Orte werden zweimal benutzt (Einsetzen und Startfreigabe), was drin ist, bleibt drin
    const nur = (n, k) => weit[n] = Math.max(weit[n] || 0, k), sanft = k => k * k * (3 - 2 * k);
    /** Zelle n (1 bis 3) in den Schrank schieben */
    raum.zelle = (n, k) => { k = nur('z' + n, k); const z = b['zelle' + n], w = p.richtung[n - 1] * Math.PI / 180, d = .75 * (1 - sanft(k)); z.visible = k > .02; z.position.set(Math.sin(w) * d, 0, Math.cos(w) * d); b['aus' + n].visible = k < 1; b['an' + n].visible = k >= 1; };
    raum.navigation = k => { b.nav.visible = nur('nav', k) >= 1; };
    /** Eis am Tankventil */
    raum.frost = k => { k = nur('frost', k); b.frost.visible = k < 1; b.frost.userData.dreh.scale.setScalar(1 - .85 * sanft(k)); };
    for (const n of [1, 2, 3]) raum.zelle(n, 0); raum.navigation(0); raum.frost(0);
  },
  takt(dt, spiel, raum, zeit) { turm.takt(zeit); },
});
