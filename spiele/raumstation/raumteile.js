// Macht aus der fest gebackenen Einrichtung eines Raums bewegliche Teile: schneidet Dreiecke heraus und hängt sie in eine eigene Gruppe.
// Licht und Oberfläche bleiben, weil die Teile dieselben Daten benutzen. Es muss also nichts neu gebacken werden.
import * as T from './three.min.js';
import { Bau } from './film/bau.js';

const rechts = new T.Vector3(1, 0, 0), hoch = new T.Vector3(0, 1, 0);
/** Lage an einer Wand oder auf einem Möbel. winkel: Richtung aus der Fläche heraus (Bogenmaß, 0 = +z), neigung: 0 = senkrechte Wand, PI/2 = liegt flach, zeigt nach oben.
 *  Darin gilt x nach rechts (vom Spieler aus gesehen), y nach oben, z heraus zum Spieler. */
export function lage(ort, winkel = 0, neigung = 0) { const g = new T.Group(); g.position.fromArray(ort); g.quaternion.setFromAxisAngle(hoch, winkel).multiply(new T.Quaternion().setFromAxisAngle(rechts, -neigung)); g.updateMatrixWorld(); return g; }

/** Bewegliche Gruppe um einen Drehpunkt. Bewegt wird .dreh (Verschiebung und Drehung in den Achsen der Lage), Inhalt in Raumkoordinaten kommt in .kern */
export function gelenk(raum, ort, winkel = 0, neigung = 0) {
  const g = lage(ort, winkel, neigung), dreh = new T.Group(), kern = new T.Group(); kern.applyMatrix4(g.matrix.clone().invert()); g.add(dreh); dreh.add(kern); raum.gruppe.add(g); g.updateMatrixWorld(true);
  return { gruppe: g, dreh, kern, /** Griffstelle zum Anfassen, in den Achsen der Lage; achse: Richtung der Stange */ marke(x, y, z, achse = [1, 0, 0]) { const m = new T.Object3D(); m.position.set(x, y, z); m.userData.achse = new T.Vector3(...achse).normalize(); dreh.add(m); return m; } };
}

/** Schneidet aus. liste: [{ ort, winkel, neigung?, von: [x, y, z], bis: [x, y, z], ziel?: gelenk, stoffe?: ['lack', …] }], von und bis in den Achsen der Lage.
 *  Ein Dreieck gehört zum ersten Kasten, in dem alle drei Ecken liegen. Ohne ziel verschwindet es. */
export function schneiden(raum, liste) {
  const k = liste.map(s => ({ ...s, inv: lage(s.ort, s.winkel, s.neigung).matrixWorld.clone().invert() })), v = new T.Vector3(), m = new T.Matrix4();
  for (const netz of [...raum.meshes]) {
    if (netz.parent !== raum.gruppe) continue; const wahl = k.map((s, i) => ({ s, i })).filter(({ s }) => !s.stoffe || s.stoffe.includes(netz.name)); if (!wahl.length) continue;
    netz.updateMatrixWorld(); const a = netz.geometry.attributes.position, ix = netz.geometry.index.array, n = a.count, drin = new Uint32Array(n);
    // Grobe Grenzen zuerst: nur wenige Ecken kommen überhaupt in Frage
    const welt = wahl.map(({ s }) => { const b = new T.Box3(), z = m.copy(s.inv).invert(); for (let e = 0; e < 8; e++) b.expandByPoint(v.set((e & 1 ? s.bis : s.von)[0], (e & 2 ? s.bis : s.von)[1], (e & 4 ? s.bis : s.von)[2]).applyMatrix4(z)); return b.applyMatrix4(m.copy(netz.matrixWorld).invert()); }); let treffer = false;
    for (let i = 0; i < n; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); for (let j = 0; j < wahl.length; j++) { const b = welt[j]; if (x < b.min.x || x > b.max.x || y < b.min.y || y > b.max.y || z < b.min.z || z > b.max.z) continue; const { s } = wahl[j]; v.set(x, y, z).applyMatrix4(netz.matrixWorld).applyMatrix4(s.inv); if (v.x >= s.von[0] && v.x <= s.bis[0] && v.y >= s.von[1] && v.y <= s.bis[1] && v.z >= s.von[2] && v.z <= s.bis[2]) { drin[i] |= 1 << j; treffer = true; } } }
    if (!treffer) continue; const teile = wahl.map(() => []);
    for (let i = 0; i < ix.length; i += 3) { const q = drin[ix[i]] & drin[ix[i + 1]] & drin[ix[i + 2]]; if (!q || ix[i] === ix[i + 1]) continue; const j = 31 - Math.clz32(q & -q); teile[j].push(ix[i], ix[i + 1], ix[i + 2]); ix[i + 1] = ix[i + 2] = ix[i]; }
    netz.geometry.index.needsUpdate = true;
    teile.forEach((t, j) => {
      const { s } = wahl[j]; if (!t.length || !s.ziel) return; const g = new T.BufferGeometry(); for (const [name, wert] of Object.entries(netz.geometry.attributes)) g.setAttribute(name, wert); g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(t) : new Uint16Array(t), 1));
      const teil = new T.Mesh(g, netz.material); teil.position.copy(netz.position); teil.scale.copy(netz.scale); teil.frustumCulled = false; teil.name = netz.name; teil.renderOrder = netz.renderOrder; s.ziel.kern.add(teil);
    });
  }
}

/** Offener Kasten von innen gesehen, füllt das Loch hinter einer Tür oder unter einem Deckel. Öffnung bei z = 0, Maße Breite, Höhe, Tiefe */
export function innenraum(stoff, b, h, t, { f = '#3a4145', rau = .7, met = .3, boden = null } = {}) {
  const B = b / 2, H = h / 2, a = new Bau(), q = (...p) => a.flaeche(p); a.stil({ f, tafel: 0, rau, met });
  q([-B, -H, -t], [B, -H, -t], [B, H, -t], [-B, H, -t]); q([-B, -H, 0], [-B, -H, -t], [-B, H, -t], [-B, H, 0]); q([B, -H, -t], [B, -H, 0], [B, H, 0], [B, H, -t]); q([-B, H, -t], [B, H, -t], [B, H, 0], [-B, H, 0]);
  if (boden) a.stil({ f: boden, tafel: 0, rau: .9, met: 0 }); q([-B, -H, 0], [B, -H, 0], [B, -H, -t], [-B, -H, -t]); return a.netz(stoff);
}
