// Eishöhle unter dem Bohrloch: das Geflecht glimmt im Takt des Kerns, Nester brennen ab, nach dem Rekorder steht der Kern in Flammen.
import { allgemein } from '../material.js';
import { KAPITEL } from '../geschichte.js';
import { natur } from '../natur.js';
import { feuer } from '../himmel.js';
import { dampf } from '../effekte.js';

let zeit = 0, brand, flammen = [], glut = [], ende = 0;
/** Nach der Szene am Kern brennt er */
function brennt(spiel) {
  const h = spiel.handlung, k = h?.laeuft && KAPITEL[h.kap]; if (!k || k.id !== 'tiefe') return false;
  const i = k.schritte.findIndex(q => q.art === 'szene' && q.id === 's19_kern'); return i >= 0 && h.schritt > i;
}
export default {
  titel: 'Unter dem Bohrloch', untertitel: '412 Meter Eis',
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich, g = raum.gruppe; zeit = ende = 0; glut = [0, 0, 0];
    flammen = p.glut.map(o => { const f = feuer([o, [o[0] + .8, o[1], o[2] + .5, 1.7], [o[0] - .7, o[1], o[2] + .6, 1.6]], 46); f.mesh.visible = false; g.add(f.mesh); return f; });
    const [x, y, z] = p.herz; brand = feuer([[x, y - 2, z + 1.6, 4.5], [x - 2, y - 2.6, z + 1, 3.4], [x + 2, y - 2.6, z + 1, 3.4], [x - 5, y - 3, z + 3, 2.6], [x + 5, y - 3, z + 2.4, 2.6], [x, y + 1, z + 1.2, 3.5]], 40); brand.mesh.visible = false; g.add(brand.mesh);
    const d = dampf(p.dampf); d.renderOrder = 6; d.userData.ohneSpiegel = true; g.add(d);
    /** Nest n (1 bis 3) anzünden: k von 0 bis 1, danach glimmt es nur noch */
    raum.nest = (n, k) => { const e = k * k * (3 - 2 * k); b['nest' + n].userData.dreh.scale.set(1 - .12 * e, 1 - .8 * e, 1 - .12 * e); glut[n - 1] = k; };
    /** Zündkasten n: Lampe grün */
    raum.zuender = (n, k) => { b['zuender' + n].visible = k >= 1; };
    raum.stelleRekorder = k => { b.rekorder.visible = k > .6; };
    for (const n of [1, 2, 3]) raum.zuender(n, 0); raum.stelleRekorder(0);
  },
  betreten(spiel) { spiel.klang.umgebung('hoehle'); },
  takt(dt, spiel, raum) {
    zeit += dt; const an = brennt(spiel); ende += ((an ? 1 : 0) - ende) * Math.min(1, dt * .8);
    // Herzschlag: zwei Schläge, dann Ruhe
    const t = zeit * .62 % 1, schlag = Math.exp(-(((t - .12) / .06) ** 2)) + .7 * Math.exp(-(((t - .34) / .07) ** 2)), f = 1.5 + .5 * Math.sin(zeit * 9.1) * Math.sin(zeit * 5.3) + .4 * Math.sin(zeit * 21.7);
    allgemein.flackern.value = (.62 + .55 * schlag) * (1 - ende) + f * 1.5 * ende;
    natur.leuchten.value.set(2.6, .52, .10); natur.puls.value = (.55 + .9 * schlag) * (1 - .8 * ende);
    raum.beweglich.herz.userData.dreh.scale.setScalar(1 + (.05 * schlag) * (1 - ende) - .3 * ende);
    glut.forEach((k, i) => { flammen[i].mesh.visible = k > .05; flammen[i].uniforms.kraft.value = k < 1 ? .35 + .65 * k : Math.max(.42, flammen[i].uniforms.kraft.value - dt * .04); });
    brand.mesh.visible = ende > .02; brand.uniforms.kraft.value = .3 + .7 * ende;
  },
  verlassen() { natur.leuchten.value.set(0, 0, 0); natur.puls.value = 1; },
};
