// Mine Tiefenrausch: Grubenlampen, Verbruch vor Stollen 4, dahinter Geflecht und Schildkern. Die Sprengung räumt den Weg frei.
import { allgemein } from '../material.js';
import { natur } from '../natur.js';
import { dampf, funken } from '../effekte.js';
import { schildkern } from '../schildkern.js';

let K, zeit = 0, wumm = 0, staub, funke;
export default {
  titel: 'Mine Tiefenrausch', untertitel: 'Schildwerk 3, 180 Meter unter dem Eis',
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich, g = raum.gruppe, da = [0, 0, 0], dran = [0, 0, 0]; zeit = wumm = 0; K = raum.kernwerk = schildkern(spiel, raum);
    const d = dampf(p.dampf); d.renderOrder = 6; d.userData.ohneSpiegel = true; g.add(d); staub = dampf([0, 1.4, -12.6]); staub.scale.setScalar(5); staub.renderOrder = 6; staub.userData.ohneSpiegel = true; staub.userData.kraft.value = 0; g.add(staub); funke = funken([0, 1.6, -13]); funke.mesh.scale.setScalar(4); funke.mesh.userData.ohneSpiegel = true; g.add(funke.mesh);
    raum.generator = k => { b.generator.userData.dreh.rotation.z = -k * 22; };
    /** Ladung n aus der Sprengkammer nehmen und am Verbruch anbringen */
    raum.nimmLadung = (n, k) => { da[n - 1] = k; b['vorrat' + n].visible = k < 1; };
    raum.setzeLadung = (n, k) => { dran[n - 1] = k; b['ladung' + n].visible = k >= 1 && b.geroell.visible; };
    raum.setzeNaechste = () => { const n = dran.findIndex(k => k < 1); if (n >= 0) raum.setzeLadung(n + 1, 1); };
    /** Zündhebel: bei 1 geht der Verbruch hoch. sofort beim Laden */
    raum.zuenden = (k, sofort) => {
      b.zuendhebel.position.y = -.26 * Math.sin(Math.min(1, k) * Math.PI / 2); if (k < 1 || !b.geroell.visible) return;
      b.geroell.visible = false; raum.kasten.geroell[6] = false; for (const n of [1, 2, 3]) b['ladung' + n].visible = false; if (sofort || zeit < 1) return;
      wumm = 1; funke.zuenden(); spiel.waffen?.ruetteln?.(1.2); for (const [f, l, t] of [[45, 3.2, 2.6], [90, 2, 1.6], [700, .9, 1.2]]) spiel.klang.stoss(f, 'lowpass', 1, l, t, .9); spiel.melde('sprengung');
    };
    for (const n of [1, 2, 3]) { raum.nimmLadung(n, 0); raum.setzeLadung(n, 0); }
  },
  betreten(spiel) { spiel.klang.umgebung('hoehle'); },
  takt(dt, spiel, raum) {
    zeit += dt; K.takt(dt); wumm = Math.max(0, wumm - dt * .16); staub.userData.kraft.value = wumm * 3; funke.takt(dt * .6); natur.leuchten.value.set(2.2, .46, .10).multiplyScalar(K.aus ? .35 : 1); natur.puls.value = .7 + .3 * Math.sin(zeit * 1.7); allgemein.flackern.value = K.licht;
  },
  verlassen() { natur.leuchten.value.set(0, 0, 0); natur.puls.value = 1; },
};
