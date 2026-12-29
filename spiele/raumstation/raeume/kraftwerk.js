// Erdwärmewerk: drei Turbinen, Ventilwand, glühende Bohrlochgrube, hinten der Schildkern.
import { allgemein } from '../material.js';
import { dampf, funken } from '../effekte.js';
import { schildkern } from '../schildkern.js';

let K, zeit = 0, lauf = [1, 1, 1], druck = 0, leck, lecks = [], warn;
export default {
  titel: 'Erdwärmewerk', untertitel: 'Schildwerk 2',
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich, g = raum.gruppe; zeit = druck = 0; lauf = [1, 1, 1]; K = raum.kernwerk = schildkern(spiel, raum);
    lecks = [p.dampf, p.dampf2, [-8.8, 3.4, 5], [9.4, 2.6, -1.5]].map((o, i) => { const d = dampf(o); d.renderOrder = 6; d.userData.ohneSpiegel = true; d.scale.setScalar(i < 2 ? 2.6 : 1.3); d.userData.kraft.value = i < 2 ? 1 : 0; g.add(d); return d; });
    warn = spiel.warnlampe; warn.position.set(0, 6.8, -7.5); warn.intensity = 0;
    raum.sicherung = k => { b.sicherung.userData.dreh.rotation.x = k * 1.5; };
    raum.ventil = (n, k) => { b['ventil' + n].userData.dreh.rotation.z = -k * 7; };
    /** Regler n einer Turbine aufdrehen: Sie läuft immer schneller */
    raum.regler = (n, k) => { b['regler' + n].userData.dreh.rotation.z = k * 5; lauf[n - 1] = 1 + k * 3.5; };
    raum.ueberdruck = k => { druck = k; };
  },
  takt(dt, spiel, raum) {
    zeit += dt; K.takt(dt); const s = allgemein.strom.value; for (const n of [1, 2, 3]) raum.beweglich['rotor' + n].userData.dreh.rotation.z += dt * lauf[n - 1] * 5 * (K.aus ? .15 : 1) * (.2 + .8 * s);
    const w = Math.max(druck, (lauf[0] + lauf[1] + lauf[2] - 3) / 10.5 * .6); lecks[2].userData.kraft.value = w; lecks[3].userData.kraft.value = Math.max(0, w * 1.4 - .4); allgemein.flackern.value = K.licht;
    warn.intensity = w > .3 || K.aus ? 60 : 0; warn.target.position.set(Math.sin(zeit * 3) * 7, 1, -7.5 + Math.cos(zeit * 3) * 7); warn.target.updateMatrixWorld();
  },
};
