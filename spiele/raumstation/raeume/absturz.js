// Absturzstelle: tiefe Sonne in der Lücke der Felswand, brennende Wrackteile, Trümmer von Erebos am Himmel. Fassung 'nacht': Dunkelheit und Polarlicht.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { funken, dampf } from '../effekte.js';
import { himmel, schneetreiben, schwaden, feuer, rauch, sternschnuppen } from '../himmel.js';

const SONNE = [.42, .30, .86];
let H, schnee, wehen, brand, funke, stern, zeit = 0, naechstes = 3;
export default {
  titel: 'Absturzstelle', untertitel: 'Nyx IV, minus 61 Grad',
  aufbauen(spiel, raum) {
    const g = raum.gruppe, p = raum.punkte;
    H = himmel(spiel.bilder, { sonne: SONNE, sonnenfarbe: [3.4, 2.0, 1.1], horizont: [.30, .33, .38], zenit: [.05, .10, .19], glut: [.62, .30, .13], wolken: .5, wolkenfarbe: [.15, .17, .21], sterne: .7, ring: 1 }, { berge: 62, nah: 58, saat: 3 }); g.add(H.gruppe);
    schnee = schneetreiben({ staerke: .12, wind: [-1.5, -.9] }); wehen = schwaden({ bereich: [-24, 24, -31, 33], boden: raum.boden, wind: [-1.6, -1], dichte: .13 }); brand = feuer(p.feuer); stern = sternschnuppen(5, [.7, -.4, -.5]);
    const r = rauch(p.rauch, { hoch: 24, wind: [-9, -6] }), d = dampf(p.dampf); funke = funken(p.funken); d.renderOrder = funke.mesh.renderOrder = 6; d.userData.ohneSpiegel = funke.mesh.userData.ohneSpiegel = true;
    g.add(schnee.mesh, wehen.mesh, brand.mesh, r, stern.gruppe, d, funke.mesh); raum.wetter = { himmel: H, schnee, wehen, brand };
  },
  takt(dt, spiel, raum) {
    zeit += dt; H.takt(zeit, dt); schnee.takt(dt); wehen.takt(dt); stern.takt(dt, spiel.kamera); allgemein.flackern.value = .78 + .16 * Math.sin(zeit * 9.1) * Math.sin(zeit * 5.3) + .12 * Math.sin(zeit * 21.7) * Math.sin(zeit * 3.1);
    if ((naechstes -= dt) < 0) { funke.zuenden(); spiel.klang.funke(); naechstes = 3 + Math.random() * 9; } funke.takt(dt);
  },
};
