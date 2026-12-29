// Tiere in der offenen Eiswelt: kleine Rudel zwischen den Gebäuden, in der Ferne ziehen Kolosse vorbei. Was zurückbleibt, verschwindet.
import { hoehe } from './gelaende.js';

const RUDEL = [['laeufer', 2, 'streift'], ['laeufer', 3, 'streift'], ['speier', 1, 'streift'], ['graeber', 1, 'streift'], ['laeufer', 4, 'jagt']], WEG = 105, zf = (a, b) => a + Math.random() * (b - a);
/** Liefert takt(dt). offen(): läuft die offene Welt? weit(id): Entfernung zu einem Gebäude */
export function rudel(spiel, { offen, weit }) {
  let uhr = 35, koloss = zf(60, 140), nr = 0; const { ich } = spiel, leicht = spiel.geraet.leicht;
  /** Platz außerhalb des Blickfelds oder hinter einer Kuppe */
  function platz(r0, r1) {
    const y = ich.hoehe + 1.6; for (let i = 0; i < 24; i++) {
      const w = Math.random() * 6.283, r = zf(r0, r1), x = ich.x + Math.sin(w) * r, z = ich.z + Math.cos(w) * r, b = spiel.raum.boden(x, z); if (Math.abs(b - ich.hoehe) > 22 || spiel.raum.kollision.some(k => Math.abs(k[0] - x) < k[2] + 3 && Math.abs(k[1] - z) < k[3] + 3)) continue;
      const vorn = -Math.sin(w) * Math.sin(ich.drehung) - Math.cos(w) * Math.cos(ich.drehung); let verdeckt = false; for (let k = .15; k < .95 && !verdeckt; k += .1) verdeckt = hoehe(ich.x + (x - ich.x) * k, ich.z + (z - ich.z) * k) > y + (b + 1.4 - y) * k; if (vorn < .25 || verdeckt) return { x, z, w };
    } return null;
  }
  return dt => {
    const A = spiel.aliens; if (!A?.entfernen || !offen()) return;
    for (const w of [...A.wesen]) { const d = Math.hypot(w.ort.x - ich.x, w.ort.z - ich.z); if (d > (w.zustand === 'zieht' ? 230 : WEG)) A.entfernen(w); }
    const nahe = A.anzahl(), schutz = ['werkstatt', 'nyx1', 'kraftwerk', 'mine', 'bunker', 'wrack', 'sternwarte', 'depot', 'hafen', 'absturz'].some(id => weit(id) < 60), nacht = spiel.raum.nacht || 0;
    if (!nahe && !schutz) uhr -= dt * (1 + nacht * .6); koloss -= dt;
    if (uhr < 0) { const p = platz(44, 56); if (!p) { uhr = 3; return; } uhr = zf(50, 95); let [art, n, zustand] = RUDEL[nr < 2 ? nr : Math.random() * RUDEL.length | 0]; nr++; if (art === 'graeber' && spiel.raum.untergrund(p.x, p.z) !== 'schnee') art = 'laeufer', n = 2; if (leicht) n = Math.min(3, n); for (let i = 0; i < n; i++) { const w = i * 2.4; A.neu(art, { x: p.x + Math.cos(w) * 1.6, z: p.z + Math.sin(w) * 1.6, drehung: p.w + Math.PI, zustand }); } }
    if (koloss < 0) { const p = platz(125, 170); koloss = p ? zf(150, 280) : 5; if (p && !A.wesen.some(w => w.zustand === 'zieht')) A.neu('koloss', { x: p.x, z: p.z, drehung: p.w + Math.PI / 2, zustand: 'zieht' }); }
  };
}
