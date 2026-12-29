// Felsbrocken, Eisnadeln und Schollen, aus der Stelle berechnet: Dieselbe Gegend sieht immer gleich aus, gespeichert wird nichts.
import * as T from '../three.min.js';
import { UMFANG } from './orte.js';
import { hoehe, normale, gebirge, piste, rausch, modulo, SEE } from './gelaende.js';

const ZELLE = 48, ZN = UMFANG / ZELLE, z01 = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 974634593); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

/** Körper mit den Anteilen von natur.js je Ecke */
function koerper(saat, art) {
  const g0 = art === 'nadel' ? new T.CylinderGeometry(.05, .42, 1, 6, 5) : new T.IcosahedronGeometry(1, 3), p = g0.attributes.position, g = new T.BufferGeometry(), n = p.count, P = new Float32Array(n * 3), F = new Uint8Array(n * 4), r = (x, y, z, m, s) => rausch((x + 20) * m + y * m * .7, (z + 20) * m - y * m * .6, 1, s + saat);
  for (let i = 0; i < n; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (art === 'nadel') { const h = y + .5, k = 1 + .5 * r(x, y * 2, z, 2.3, 3); x = x * k + h * h * .22 * Math.sin(saat * 2.1); z = z * k + h * h * .16 * Math.cos(saat * 3.3); y = h * 1.0 - .06; }
    else { const f = 1 + .55 * r(x, y, z, 1.1, 1) + .22 * r(x, y, z, 2.7, 2) + .08 * r(x, y, z, 6, 5); x *= f; y *= f * (art === 'scholle' ? .34 : .82); z *= f; const s = 5 + saat % 3; if (art === 'fels') { const q = Math.round(Math.atan2(z, x) * s / 6.283) / s * 6.283, l = Math.cos(Math.atan2(z, x) - q); x *= .82 + .18 / l; z *= .82 + .18 / l; } y += art === 'scholle' ? .1 : .32; }
    P.set([x, y, z], i * 3);
  }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); if (g0.index) g.setIndex(g0.index); g.computeVertexNormals();
  if (!g0.index) { const N = g.attributes.normal, m = new Map(), k = i => `${P[i * 3].toFixed(3)},${P[i * 3 + 1].toFixed(3)},${P[i * 3 + 2].toFixed(3)}`; for (let i = 0; i < n; i++) { const e = m.get(k(i)) || [0, 0, 0]; e[0] += N.getX(i); e[1] += N.getY(i); e[2] += N.getZ(i); m.set(k(i), e); } for (let i = 0; i < n; i++) { const e = m.get(k(i)), l = Math.hypot(...e) || 1, w = .55; N.setXYZ(i, N.getX(i) * (1 - w) + e[0] / l * w, N.getY(i) * (1 - w) + e[1] / l * w, N.getZ(i) * (1 - w) + e[2] / l * w); } }
  for (let i = 0; i < n; i++) { const o = g.attributes.normal.getY(i), oben = Math.max(0, Math.min(1, (o - .45) * 2.4)); F.set(art === 'fels' ? [oben * 255, 0, 0, 0] : [oben * (art === 'nadel' ? 110 : 235), 255, 0, 0], i * 4); }
  g.setAttribute('farbe', new T.BufferAttribute(F, 4, true)); g0.dispose(); return g;
}

// art, Halbmesser von bis, Sichtweite, Hindernis (Anteil des Halbmessers)
const ARTEN = [['fels', 1, 260], ['fels', 2, 260], ['fels', 4, 420], ['nadel', 1, 340], ['nadel', 2, 340], ['scholle', 3, 300]];

export function streu(stoff, frei, { menge = 1 } = {}) {
  const gruppe = new T.Group(), MAX = 900, netze = ARTEN.map(([art, saat]) => { const m = new T.InstancedMesh(koerper(saat, art), stoff, MAX); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.name = 'streu'; gruppe.add(m); return m; });
  const zellen = new Map(), o = new T.Object3D(); let wo = [1e9, 1e9]; const kaesten = [], HALB = 2;
  /** Alles in einer Zelle: { a: Art, x, z, y, r, ... } */
  function zelle(i, j) {
    const k = i + '/' + j; if (zellen.has(k)) return zellen.get(k); const a = ((i % ZN) + ZN) % ZN, b = ((j % ZN) + ZN) % ZN, l = [], mx = (i + .5) * ZELLE, mz = (j + .5) * ZELLE, berg = gebirge(mx, mz), feld = rausch(mx, mz, 384, 30), n = Math.round((1.4 + 5 * berg + 5 * Math.max(0, feld)) * menge * (.4 + 1.2 * z01(a, b, 1)));
    for (let q = 0; q < n; q++) {
      const s = e => z01(a * 31 + q, b * 17 + q * 7, e), x = (i + s(2)) * ZELLE, z = (j + s(3)) * ZELLE, h = hoehe(x, z), N = normale(x, z, 1.2); if (piste(x, z) < 7 || !frei(x, z)) continue; const eis = h < SEE + .4;
      let art, r; if (eis) { art = s(4) < .55 ? 5 : 3 + (s(5) * 2 | 0); r = art === 5 ? .6 + 2.6 * s(6) ** 2 : 1.4 + 5.5 * s(6) ** 3; } else if (feld > .25 && s(4) < .5) { art = 3 + (s(5) * 2 | 0); r = 1.2 + 6.5 * s(6) ** 2.5; } else { const gross = s(6); art = gross > .9 ? 2 : s(5) * 2 | 0; r = .28 + 1.5 * gross ** 3 + (gross > .9 ? 1.2 + 4 * (gross - .9) * 10 * (.4 + berg) : 0); }
      if (N[1] < .84 && (r > .9 || N[1] < .62)) continue; l.push({ a: art, x, z, y: h - r * (art === 3 || art === 4 ? .05 : .18), r, w: s(7) * 6.283, k: [N[2] * .5 + (s(8) - .5) * .3, -N[0] * .5 + (s(9) - .5) * .3], hoch: .8 + .5 * s(10) });
    } zellen.set(k, l); return l;
  }
  function neu(x, z) {
    const zahl = netze.map(() => 0), R = 9, ci = Math.floor(x / ZELLE), cj = Math.floor(z / ZELLE);
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (const s of zelle(ci + i, cj + j)) {
      const d = Math.hypot(s.x - x, s.z - z); if (d > ARTEN[s.a][2] * Math.min(1.2, .35 + s.r * .5) || zahl[s.a] >= MAX) continue; o.position.set(s.x, s.y, s.z); o.rotation.set(s.k[0], s.w, s.k[1]); if (s.a === 3 || s.a === 4) o.scale.set(s.r * .8, s.r, s.r * .8); else o.scale.set(s.r, s.r * s.hoch, s.r); o.updateMatrix(); netze[s.a].setMatrixAt(zahl[s.a]++, o.matrix);
    }
    netze.forEach((m, a) => { m.count = zahl[a]; m.instanceMatrix.needsUpdate = true; }); if (zellen.size > 1600) { for (const k of zellen.keys()) { const [i, j] = k.split('/').map(Number); if (Math.abs(i - ci) > R + 2 || Math.abs(j - cj) > R + 2) zellen.delete(k); } }
  }
  return {
    gruppe, takt(x, z) { if (Math.hypot(x - wo[0], z - wo[1]) < 12) return; wo = [x, z]; neu(x, z); },
    /** Hindernisse im Umkreis, als Kästen [x, z, hx, hz, w, Höhe, an] */
    hindernisse(x, z, weit, aus) { const ci = Math.floor(x / ZELLE), cj = Math.floor(z / ZELLE), R = Math.ceil(weit / ZELLE); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (const s of zelle(ci + i, cj + j)) { if (s.r < .5 || Math.hypot(s.x - x, s.z - z) > weit) continue; const nadel = s.a === 3 || s.a === 4, h = s.r * (nadel ? .30 : s.a === 5 ? .95 : .82); if (s.a === 5 && s.r < 1.2) continue; aus.push(s.kasten ||= [s.x, s.z, h, h, -s.w, s.r * (nadel ? .9 : s.a === 5 ? .5 : 1.1), true, s]); } return aus; },
    entsorgen() { netze.forEach(m => { m.geometry.dispose(); m.dispose(); }); gruppe.removeFromParent(); },
  };
}
