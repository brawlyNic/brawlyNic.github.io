// Aufstellen von Requisiten in einem Raum: eigenes Koordinatensystem mit Ursprung und Blickrichtung, Licht aus den Lichtproben, Aufräumen.
import * as T from '../three.min.js';
import { raumstoff } from './leute.js';

/** ort: [x, y, z] im Raum, winkel: Drehung um y. a(x, y, z) rechnet in Raumkoordinaten um. */
export function buehne(f, ort, winkel = 0, { hoehe = .8 } = {}) {
  const { spiel } = f, g = new T.Group(), v = new T.Vector3(); g.position.set(...ort); g.rotation.y = winkel; g.updateMatrixWorld(); spiel.raum.gruppe.add(g); let ab = null;
  const b = { gruppe: g, stoff: raumstoff(), a: (x, y, z) => v.set(x, y, z).applyMatrix4(g.matrixWorld).toArray(), dazu(o, x = 0, y = 0, z = 0, dreh = 0) { o.position.set(x, y, z); if (dreh) o.rotation.y = dreh; g.add(o); return o; },
    /** Kamerafahrt aus Bühnenkoordinaten: [[k, von, nach, werte], …] */
    fahrt: kam => kam.map(([k, von, nach, w]) => [k, b.a(...von), b.a(...nach), w]),
    fertig() { ab = spiel.beleuchte(g, { hoehe }); return b; },
    weg() { ab?.(); g.traverse(o => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); g.removeFromParent(); } };
  return b;
}
