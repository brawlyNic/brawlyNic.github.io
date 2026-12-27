// Gärten: Himmel über dem Glasgewölbe, Wasser im Becken, tropfende Leitung, drehbare Ventilräder und Helme.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { weltall, dampf, wasser } from '../effekte.js';

let all, zeit = 0;
export default {
  titel: 'Gärten', untertitel: 'Kuppel 2, Luftfeuchte 94 %',
  untergrund: (x, z) => Math.abs(z - 5.6) < .2 || Math.abs(z + 7.2) < .2 ? 'gitter' : 'platte',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe;
    all = weltall(spiel.bilder.planet, { lage: new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), .62), ort: [-30, 4, -108], radius: 50 }); g.add(all.gruppe);
    const w = wasser(2.7); w.position.set(...p.wasser); g.add(w); raum.wasser = w;
    const glas = new T.Mesh(new T.CylinderGeometry(1, 1, 27, 24, 1, true, -Math.PI / 2, Math.PI), new T.MeshBasicMaterial({ color: '#a9d4e6', transparent: true, opacity: .045, side: T.DoubleSide, depthWrite: false }));
    glas.rotation.x = -Math.PI / 2; glas.scale.set(10.98, 1, 5.78); glas.position.y = 3.6; glas.renderOrder = 2; glas.userData.fest = 'glas'; g.add(glas);
    const d = dampf(p.dampf); d.renderOrder = 3; d.userData.ohneSpiegel = true; g.add(d);
    /** Ventilrad zudrehen, k von 0 (offen) bis 1 (zu) */
    raum.ventil = (n, k) => { raum.beweglich[n].userData.dreh.rotation.z = -k * 9; };
    all.takt(0);
  },
  takt(dt, spiel, raum) {
    zeit += dt; all.takt(zeit);
    allgemein.flackern.value = Math.sin(zeit * 31) * Math.sin(zeit * 7.3) > .55 ? .25 : 1;
    for (let i = 1; i < 5; i++) { const h = raum.beweglich['helm' + i].userData.dreh; h.rotation.z = Math.sin(zeit * .55 + i * 2) * .035; h.rotation.x = Math.sin(zeit * .43 + i) * .03; }
  },
};
