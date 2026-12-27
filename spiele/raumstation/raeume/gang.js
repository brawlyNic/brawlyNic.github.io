// Quartiere: Planet im Bullauge, flackernde Wandlampen, Lüftungsschotts zum Zukurbeln.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { weltall, dampf } from '../effekte.js';

let all, zeit = 0, naechstes = 4, stoerung = 0;
export default {
  titel: 'Quartiere', untertitel: 'Ring A, 41 Betten',
  untergrund: (x, z) => Math.abs(x) < .7 && z > 3.4 && z < 14.2 || Math.abs(x - 6.4) < .7 && z < -2.4 && z > -13.4 ? 'teppich' : 'platte',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe;
    all = weltall(spiel.bilder.planet, { lage: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2), ort: [-18, -30, -100], radius: 52 }); g.add(all.gruppe); all.takt(0);
    const glas = new T.Mesh(new T.CircleGeometry(.95, 40), new T.MeshBasicMaterial({ color: '#9fd0e6', transparent: true, opacity: .05, depthWrite: false }));
    glas.position.fromArray(p.fenster); glas.position.x -= .3; glas.rotation.y = Math.PI / 2; glas.renderOrder = 2; glas.userData.fest = 'glas'; g.add(glas);
    const d = dampf([4.95, 1.68, -2.4]); d.renderOrder = 3; d.userData.ohneSpiegel = true; g.add(d);
    /** Lüftungsschott 1 bis 3 zukurbeln, k von 0 (offen) bis 1 (zu) */
    raum.schott = (n, k) => { raum.beweglich['schott' + n].position.y = raum.beweglich['schott' + n].userData.schub.y * k; raum.beweglich[`schott${n}_rad`].userData.dreh.rotation.z = -k * 12; };
  },
  takt(dt) {
    zeit += dt; all.takt(zeit);
    if (zeit > naechstes) { stoerung = .2 + Math.random() * 1.6; naechstes = zeit + stoerung + 2 + Math.random() * 7; }
    stoerung -= dt; allgemein.flackern.value = stoerung > 0 ? (Math.sin(zeit * 67) * Math.sin(zeit * 41.3) > .1 ? .8 : .05) : .95;
  },
};
