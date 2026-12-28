// Eisschlucht: Spalte mit Eisbrücke, abgestürzte Frachtsonde, Eiswand zum Wegbrennen, dahinter das Licht des Bohrturms.
import { natur } from '../natur.js';
import { fernturm } from '../himmel.js';
import { dampf } from '../effekte.js';
import { gebiet } from '../draussen.js';

let turm, nass, abmelden, glut = 0, vorher = 0;
export default gebiet({
  titel: 'Eisschlucht', untertitel: 'Drei Kilometer bis Nyx-1', berge: { berge: 58, nah: 70, saat: 9 },
  fassungen: { '': { himmel: { sonne: [-.34, .50, -.62], sonnenfarbe: [2.6, 1.9, 1.3], horizont: [.27, .35, .43], zenit: [.06, .13, .24], glut: [.30, .22, .16], wolken: .6, wolkenfarbe: [.20, .24, .29], sterne: .3, ring: .8 }, wind: [-.5, 2.2], schnee: .18, wehen: .16, laut: 1.3 } },
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich, [x, y, z, w] = p.loch; turm = fernturm(p.turm); raum.gruppe.add(turm.gruppe);
    nass = dampf([x, y - .8, z + .8]); nass.visible = false; nass.renderOrder = 6; nass.userData.ohneSpiegel = true; raum.gruppe.add(nass);
    /** Handseil über die Brücke */
    raum.seil = k => { b.seil.visible = k > .02; b.seil.position.y = -.5 * (1 - k); }; raum.seil(0);
    raum.klappe = k => { const e = k * k * (3 - 2 * k); b.klappe.userData.dreh.quaternion.setFromAxisAngle(raum.klappeAchse, -1.9 * e); };
    raum.klappeAchse = b.klappe.position.clone().set(Math.cos(p.klappe * Math.PI / 180), 0, -Math.sin(p.klappe * Math.PI / 180));
    /** Eiswand schmilzt von der Mitte her, bei 1 ist der Weg frei */
    raum.schmelzen = k => {
      natur.schmelz.value.set(x, y, z, k > 0 ? .3 + 2.3 * k : 0); if (k > vorher && k < 1) glut = 1; vorher = k; raum.kasten.eiswand[6] = k < 1; b.eiswand.userData.offen = k >= 1;
    }; raum.eis = { eiswand: raum.schmelzen }; raum.schmelzen(0); vorher = glut = 0;
  },
  takt(dt, spiel, raum, zeit) {
    // Beim Laden mitten im Kapitel gibt es die Waffen erst nach dem Raum
    const [x, y, z] = raum.punkte.loch; if (!abmelden && spiel.waffen) abmelden = spiel.waffen.schmelzbar({ name: 'eiswand', ort: [x, y, z], radius: 1.4, sekunden: 5, schmilzt: k => raum.schmelzen(k) });
    turm.takt(zeit); glut *= Math.exp(-dt * 1.6); natur.glueht.value = glut; nass.visible = glut > .04;
  },
  verlassen() { abmelden?.(); abmelden = null; natur.schmelz.value.w = natur.glueht.value = 0; },
});
