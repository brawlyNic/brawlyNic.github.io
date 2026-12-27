// Krankenstation: Glas zum Kühlraum, kalter Dunst, flackernde Lampen, Handhebel der Schleuse.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { dampf } from '../effekte.js';

let zeit = 0, naechstes = 3, stoerung = 0;
export default {
  titel: 'Krankenstation', untertitel: 'Notstrom, Kühlung aktiv',
  untergrund: () => 'platte',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe, d = dampf(p.frost); d.renderOrder = 3; d.userData.ohneSpiegel = true; g.add(d);
    const glas = new T.Mesh(new T.PlaneGeometry(2.4, 1.44), new T.MeshBasicMaterial({ color: '#9fd8ee', transparent: true, opacity: .07, side: T.DoubleSide, depthWrite: false }));
    glas.position.fromArray(p.scheibe); glas.rotation.y = Math.PI / 2; glas.renderOrder = 2; glas.userData.fest = 'glas'; g.add(glas);
    /** Handhebel der Schleuse umlegen, k von 0 bis 1 */
    raum.hebel = k => { raum.beweglich.hebel.userData.dreh.rotation.x = k * 1.9; };
  },
  takt(dt) {
    zeit += dt; if (zeit > naechstes) { stoerung = .15 + Math.random() * .9; naechstes = zeit + stoerung + 1.5 + Math.random() * 6; }
    stoerung -= dt; allgemein.flackern.value = stoerung > 0 ? (Math.sin(zeit * 73) * Math.sin(zeit * 39.1) > 0 ? .9 : .04) : .93 + .07 * Math.sin(zeit * 47);
  },
};
