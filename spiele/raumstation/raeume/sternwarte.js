// Sternwarte: Das Teleskop schwenkt über drei Spiegel auf den Schildkern, der gebündelte Strahl schmilzt die Verriegelung.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { weltall } from '../effekte.js';
import { schildkern } from '../schildkern.js';

let K, zeit = 0, soll = 0, ist = 0, strahl, an = 0, all;
function balken(a, b) { const m = new T.Mesh(new T.CylinderGeometry(.045, .045, 1, 8, 1, true), new T.MeshBasicMaterial({ color: new T.Color(.7, 1.6, 2.6), transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false })), v = new T.Vector3().subVectors(b, a); m.position.copy(a).addScaledVector(v, .5); m.scale.y = v.length(); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); m.userData.ohneSpiegel = true; m.renderOrder = 5; return m; }
export default {
  titel: 'Sternwarte Nordkamm', untertitel: 'Schildwerk 5',
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich, V = q => new T.Vector3(...q); zeit = an = 0; soll = ist = 0; K = raum.kernwerk = schildkern(spiel, raum); strahl = new T.Group(); raum.gruppe.add(strahl); all = weltall(spiel.bilder.planet, { ort: [40, 60, 150], radius: 34 }); all.gruppe.traverse(o => { o.userData.ohneSpiegel = true; }); raum.gruppe.add(all.gruppe); all.takt(0);
    // Strahlengang: Linse, Spiegel 1, 2, 3, Kern. Je Spiegel ein Stück mehr
    const spiegel = [1, 2, 3].map(n => { const v = b['spiegel' + n].userData.dreh; return v; }), orte = [V(p.linse), ...[[7.4, 1.5, -3.6], [-7.4, 1.5, -4.4], [8, 1.5, 1]].map(V), V(p.kern)], fest = [0, 0, 0]; for (let i = 0; i < 4; i++) strahl.add(balken(orte[i], orte[i + 1]));
    raum.sicherung = k => { b.sicherung.userData.dreh.rotation.x = k * 1.5; };
    /** Teleskop auf Stern n drehen (0 bis 3), k Anteil */
    raum.teleskop = (n, k) => { soll = Math.max(soll, (n - 1 + k) * 1.35); if (zeit < .5) ist = soll; };
    raum.spiegel = (n, k) => { fest[n - 1] = k; spiegel[n - 1].rotation.y = (1 - k) * 1.4; an = fest.filter(q => q >= 1).length; };
    raum.strahlAn = k => { raum.brennt = k; }; raum.brennt = 0; for (const n of [1, 2, 3]) raum.spiegel(n, 0);
  },
  takt(dt, spiel, raum) {
    zeit += dt; K.takt(dt); const d = soll - ist; if (Math.abs(d) > .002) { ist += Math.sign(d) * Math.min(Math.abs(d), dt * .35); if (spiel.laeuft && Math.random() < dt * 7) spiel.klang.stoss(60 + Math.random() * 30, 'lowpass', 2, .5, .5, .8); }
    raum.beweglich.teleskop.userData.dreh.rotation.y = ist; const flimmer = .8 + .2 * Math.sin(zeit * 41); strahl.children.forEach((m, i) => { m.visible = raum.brennt > 0 && !K.aus && i <= an; m.material.opacity = (.35 + .4 * raum.brennt) * flimmer; }); allgemein.flackern.value = K.licht;
  },
};
