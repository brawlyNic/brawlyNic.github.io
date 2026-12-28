// Wrack der Erebos: ein gekippter Gang der Quartiere, die verbrannten Gärten und Okoyes Tresor. Dahinter steht der Rest des Rings im Eis.
import { funken } from '../effekte.js';
import { sternschnuppen } from '../himmel.js';
import { gebiet } from '../draussen.js';

let funke, stern, naechstes = 2;
export default gebiet({
  titel: 'Wrack der Erebos', untertitel: 'Ring A, was davon übrig ist', berge: { berge: 58, nah: 84, saat: 21 }, brennt: true,
  fassungen: { '': { himmel: { sonne: [.62, .26, -.52], sonnenfarbe: [2.8, 1.5, .8], horizont: [.27, .27, .31], zenit: [.04, .08, .15], glut: [.70, .30, .13], wolken: .74, wolkenfarbe: [.15, .15, .18], sterne: .5, ring: .8 }, schnee: .16, wehen: .13, wind: [1.7, .8], laut: 1.2, lampen: 1.7 } },
  aufbauen(spiel, raum) {
    stern = sternschnuppen(4, [-.6, -.45, .4]); funke = funken(raum.punkte.funken); funke.mesh.renderOrder = 6; funke.mesh.userData.ohneSpiegel = true; raum.gruppe.add(stern.gruppe, funke.mesh);
    /** Zellen und Navigationsmodul verschwinden aus ihrer Halterung, sobald sie ausgebaut sind */
    raum.nimm = (name, k) => { const b = raum.beweglich[name]; if (b) { b.visible = k < 1; b.position.y = .12 * k; } };
  },
  takt(dt, spiel) { stern.takt(dt, spiel.kamera); if ((naechstes -= dt) < 0) { funke.zuenden(); spiel.klang.funke(); naechstes = 2 + Math.random() * 7; } funke.takt(dt); },
});
