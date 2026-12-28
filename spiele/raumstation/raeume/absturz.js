// Absturzstelle: tiefe Sonne in der Lücke der Felswand, brennende Wrackteile, Trümmer von Erebos am Himmel. Fassung 'nacht': Dunkelheit und Polarlicht.
import { funken } from '../effekte.js';
import { sternschnuppen } from '../himmel.js';
import { gebiet, NACHT } from '../draussen.js';

let funke, stern, naechstes = 3;
export default gebiet({
  titel: 'Absturzstelle', untertitel: 'Nyx IV, minus 61 Grad', berge: { berge: 62, nah: 58, saat: 3 }, brennt: true,
  fassungen: {
    '': { himmel: { sonne: [.42, .30, .86], sonnenfarbe: [3.4, 2.0, 1.1], horizont: [.30, .33, .38], zenit: [.05, .10, .19], glut: [.62, .30, .13], wolken: .5, wolkenfarbe: [.15, .17, .21], sterne: .7, ring: 1 } },
    nacht: { ...NACHT, lampen: 1.5 },          // die Geschichte dimmt hier den Strom, die Feuer sollen bleiben
  },
  aufbauen(spiel, raum) {
    stern = sternschnuppen(5, [.7, -.4, -.5]); funke = funken(raum.punkte.funken); funke.mesh.renderOrder = 6; funke.mesh.userData.ohneSpiegel = true; raum.gruppe.add(stern.gruppe, funke.mesh);
  },
  takt(dt, spiel) { stern.takt(dt, spiel.kamera); if ((naechstes -= dt) < 0) { funke.zuenden(); spiel.klang.funke(); naechstes = 3 + Math.random() * 9; } funke.takt(dt); },
});
