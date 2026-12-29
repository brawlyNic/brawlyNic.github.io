// Der Boden der Eiswelt: Kacheln, die nach außen gröber werden und um den Spieler herum nachwachsen.
import * as T from '../three.min.js';
import { hoehe, anteile } from './gelaende.js';

const N = 32, GROSS = 1024, STUFEN = 6;                  // 32 Zellen je Kachel, feinste Kachel 32 m, gröbste 1024 m
const ECKEN = (N + 1) * (N + 1), RAND = N * 4;

/** Dreiecke mit Schürze am Rand, damit zwischen groben und feinen Kacheln keine Lücken aufgehen */
const index = (() => {
  const ix = [], q = (i, j) => j * (N + 1) + i; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = q(i, j), b = q(i + 1, j), c = q(i, j + 1), d = q(i + 1, j + 1); (i + j) & 1 ? ix.push(a, c, b, b, c, d) : ix.push(a, c, d, a, d, b); }
  const r = []; for (let i = 0; i < N; i++) r.push(q(i, 0)); for (let j = 0; j < N; j++) r.push(q(N, j)); for (let i = N; i > 0; i--) r.push(q(i, N)); for (let j = N; j > 0; j--) r.push(q(0, j));
  for (let k = 0; k < RAND; k++) { const l = (k + 1) % RAND; ix.push(r[k], r[l], ECKEN + k, r[l], ECKEN + l, ECKEN + k); } return { alle: new T.BufferAttribute(new Uint16Array(ix), 1), rand: r };
})();
const H = new Float32Array((N + 3) * (N + 3)), A = [0, 0, 0, 0];

export function boden(stoff, { weit = 1500, feinheit = 1.5 } = {}) {
  const gruppe = new T.Group(), fertig = new Map(); let gezeigt = [], ziel = null, wo = [1e9, 1e9];
  function bauen(k) {
    const m = k.gross / N, P = new Float32Array((ECKEN + RAND) * 3), Q = new Int8Array((ECKEN + RAND) * 4), G = new Uint8Array((ECKEN + RAND) * 4), fein = m <= 4; let hoch = -1e9;
    for (let j = 0; j < N + 3; j++) for (let i = 0; i < N + 3; i++) H[j * (N + 3) + i] = hoehe(k.x + (i - 1) * m, k.z + (j - 1) * m, fein);
    for (let j = 0, o = 0; j <= N; j++) for (let i = 0; i <= N; i++, o++) {
      const c = (j + 1) * (N + 3) + i + 1, h = H[c], nx = H[c - 1] - H[c + 1], nz = H[c - N - 3] - H[c + N + 3], l = 1 / Math.hypot(nx, 2 * m, nz), ny = 2 * m * l; P[o * 3] = i * m; P[o * 3 + 1] = h; P[o * 3 + 2] = j * m; if (h > hoch) hoch = h;
      Q[o * 4] = nx * l * 127; Q[o * 4 + 1] = ny * 127; Q[o * 4 + 2] = nz * l * 127; anteile(k.x + i * m, k.z + j * m, h, ny, A); for (let e = 0; e < 4; e++) G[o * 4 + e] = Math.min(255, A[e] * 255);
    }
    index.rand.forEach((r, i) => { const o = ECKEN + i; P[o * 3] = P[r * 3]; P[o * 3 + 1] = P[r * 3 + 1] - m * 1.6 - .15; P[o * 3 + 2] = P[r * 3 + 2]; for (let e = 0; e < 4; e++) { Q[o * 4 + e] = Q[r * 4 + e]; G[o * 4 + e] = G[r * 4 + e]; } });
    const g = new T.BufferGeometry(); g.setIndex(index.alle); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 4, true)); g.setAttribute('farbe', new T.BufferAttribute(G, 4, true));
    const n = new T.Mesh(g, stoff); n.position.set(k.x, 0, k.z); n.receiveShadow = true; n.name = 'boden'; g.boundingSphere = new T.Sphere(new T.Vector3(k.gross / 2, hoch - 60, k.gross / 2), k.gross * .75 + 130); n.visible = false; n.updateMatrixWorld(); gruppe.add(n); k.netz = n; fertig.set(k.name, k); return k;
  }
  function wahl(x, z) {
    const l = [], teile = (kx, kz, gross, stufe) => {
      const dx = Math.max(0, Math.abs(kx + gross / 2 - x) - gross / 2), dz = Math.max(0, Math.abs(kz + gross / 2 - z) - gross / 2), d = Math.hypot(dx, dz); if (d > weit) return;
      if (stufe < STUFEN - 1 && d < gross * feinheit * .62) { const h = gross / 2; for (const [a, b] of [[0, 0], [h, 0], [0, h], [h, h]]) teile(kx + a, kz + b, h, stufe + 1); } else { const name = kx + '/' + kz + '/' + gross; l.push(fertig.get(name) || { name, x: kx, z: kz, gross, d }); }
    };
    const r = Math.ceil(weit / GROSS), ix = Math.floor(x / GROSS), iz = Math.floor(z / GROSS); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) teile((ix + i) * GROSS, (iz + j) * GROSS, GROSS, 0); return l;
  }
  function zeigen(l) { for (const k of gezeigt) k.netz.visible = false; for (const k of l) k.netz.visible = true; gezeigt = l; }
  return {
    gruppe, get offen() { return ziel ? ziel.filter(k => !k.netz).length : 0; }, get zahl() { return gezeigt.length; },
    /** ms: so lange darf das Nachwachsen je Bild dauern */
    takt(x, z, ms = 3) {
      if (!ziel) { if (Math.hypot(x - wo[0], z - wo[1]) < 8) return; wo = [x, z]; ziel = wahl(x, z); ziel.fehlt = ziel.filter(k => !k.netz).sort((a, b) => b.d - a.d); }
      const t = performance.now(); while (ziel.fehlt.length) { bauen(ziel.fehlt.pop()); if (performance.now() - t > ms) break; } if (ziel.fehlt.length) return;
      zeigen(ziel); ziel = null; if (fertig.size > 420) { const da = new Set(gezeigt); for (const [n, k] of fertig) { if (fertig.size < 330) break; if (da.has(k)) continue; k.netz.removeFromParent(); k.netz.geometry.dispose(); fertig.delete(n); } }
    },
    sofort(x, z) { wo = [1e9, 1e9]; ziel = null; this.takt(x, z, 1e9); },
    entsorgen() { for (const k of fertig.values()) k.netz.geometry.dispose(); fertig.clear(); gruppe.removeFromParent(); },
  };
}
