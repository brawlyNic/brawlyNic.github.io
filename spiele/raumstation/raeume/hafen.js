// Landefeld des Weltraumhafens: Das Hallentor rollt zur Seite, dahinter steht die Fähre Nyx 7 im Licht. Zellen, Tankventil und Kurbel sieht man arbeiten.
import { fernturm } from '../himmel.js';
import { dampf } from '../effekte.js';
import { gebiet } from '../draussen.js';

let turm, weit, tor = 0, soll = 0, zisch;
export default gebiet({
  titel: 'Weltraumhafen Nyx', untertitel: 'Letzter Aufruf für Flug Nyx 7', berge: { berge: 70, nah: 74, saat: 23 },
  fassungen: { '': {
    himmel: { sonne: [.62, .10, -.76], sonnenfarbe: [2.6, 1.0, .42], horizont: [.24, .21, .27], zenit: [.022, .042, .10], glut: [.85, .30, .12], wolken: .5, wolkenfarbe: [.10, .11, .16], sterne: .8, ring: .9, polar: .06 }, schnee: .3, wind: [2.2, 1.4], wehen: .2, luft: .6, laut: 1.4 } },
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich; turm = fernturm(p.fernturm); raum.gruppe.add(turm.gruppe); weit = {}; tor = soll = 0;
    // Orte können zweimal benutzt werden (Einsetzen und Startfreigabe), was drin ist, bleibt drin
    const nur = (n, k) => weit[n] = Math.max(weit[n] || 0, k), sanft = k => k * k * (3 - 2 * k);
    /** Zelle n (1 bis 3) in den Schrank schieben */
    raum.zelle = (n, k) => { k = nur('z' + n, k); const z = b['zelle' + n], w = p.richtung[n - 1] * Math.PI / 180, d = .75 * (1 - sanft(k)); z.visible = k > .02; z.position.set(Math.sin(w) * d, 0, Math.cos(w) * d); b['aus' + n].visible = k < 1; b['an' + n].visible = k >= 1; };
    /** Eis am Tankventil */
    raum.frost = k => { k = nur('frost', k); b.frost.visible = k < 1; b.frost.userData.dreh.scale.setScalar(1 - .85 * sanft(k)); };
    const stelle = () => { const w = sanft(tor); for (const n of ['torl', 'torr']) b[n].position.copy(b[n].userData.schub).multiplyScalar(w); raum.kasten.tor[6] = tor < .55; };
    /** Kurbel am Hallentor: erst ein Spalt mit der Hand, dann zieht der Motor ganz auf. sofort: ohne Fahrt (nach dem Laden) */
    raum.hallentor = (k, sofort) => { k = nur('tor', k); b.kurbel.userData.dreh.rotation.z = -k * 14; soll = k >= 1 ? 1 : k * .12; if (sofort) tor = soll; stelle(); };
    raum.torTakt = dt => { if (tor === soll) return; const vor = tor; tor += Math.max(-dt * .22, Math.min(dt * .22, soll - tor)); if (soll === 1 && vor < .16 && tor >= .16 || soll === 1 && vor < 1 && tor === 1) spiel.klang.stoss(60, 'lowpass', 1, 1.5, .9, .8); if (soll === 1 && Math.random() < dt * 5) spiel.klang.stoss(240 + Math.random() * 200, 'bandpass', 4, .3, .5, .5); stelle(); };
    raum.kistendeckel = k => { b.deckel.userData.dreh.rotation.x = -1.7 * sanft(k); };
    zisch = dampf(p.zischen); zisch.renderOrder = 6; zisch.userData.ohneSpiegel = true; raum.gruppe.add(zisch);
    for (const n of [1, 2, 3]) raum.zelle(n, 0); raum.frost(0); raum.hallentor(0, true);
  },
  takt(dt, spiel, raum, zeit) { turm.takt(zeit); raum.torTakt(dt); if (zisch) zisch.userData.kraft.value = weit.frost ? .35 : .08; },
});
