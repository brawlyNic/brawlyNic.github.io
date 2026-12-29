// Gebäude in der Landschaft: laden sich nach, sobald man in Sichtweite kommt, und stehen immer in der Kopie der Welt, die dem Spieler am nächsten ist.
import * as T from '../three.min.js';
import { ORTE } from './orte.js';
import { spanne } from './gelaende.js';
import { raster } from '../welt.js';

const WEIT = 1250, AN = 1100;
/** holen(name): Promise mit { gruppe, meshes, kopf, beweglich, kasten } aus raum.js. vorhanden: Orte mit Außenansicht */
export function bauten(holen, vorhanden, eben) {
  const gruppe = new T.Group(), alle = Object.entries(ORTE).map(([id, o]) => ({ id, ...o, w: o.dreh * Math.PI / 180, c: Math.cos(o.dreh * Math.PI / 180), s: Math.sin(o.dreh * Math.PI / 180), wx: o.x, wz: o.z, bau: null }));
  let horcher = () => {};
  const lokal = (b, x, z) => { const dx = x - b.wx, dz = z - b.wz; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; };
  const welt = (b, x, z) => [b.wx + x * b.c + z * b.s, b.wz - x * b.s + z * b.c];
  function laden(b) {
    if (b.laedt || !vorhanden.includes(b.id)) return b.laedt; return b.laedt = holen('aussen_' + b.id).then(r => { b.bau = r; r.gruppe.rotation.y = b.w; r.gruppe.traverse(m => { if (m.isMesh) { m.castShadow = m.name !== 'kleber'; m.receiveShadow = true; } }); gruppe.add(r.gruppe); stellen(b); b.platte = r.kopf.punkte.fest || []; horcher(b); }).catch(f => { console.error('Gebäude', b.id, f); setTimeout(() => { b.laedt = null; }, 20000); });
  }
  function stellen(b) { if (!b.bau) return; b.bau.gruppe.position.set(b.wx, b.y, b.wz); b.bau.gruppe.updateMatrixWorld(true); b.kaesten = b.bau.kopf.kollision.map(k => { const [x, z] = welt(b, k[0], k[1]), e = [x, z, k[2], k[3], k[4] + b.w, k[5], k[6]]; Object.defineProperty(e, 6, { get: () => k[6], set: v => { k[6] = v; }, enumerable: true }); return e; }); }
  return {
    gruppe, alle, lokal, welt, beiLaden(f) { horcher = f; alle.forEach(b => b.bau && f(b)); },
    takt(x, z) {
      for (const b of alle) { const nx = x + spanne(x, b.x), nz = z + spanne(z, b.z), d = Math.hypot(nx - x, nz - z); b.fern = d; if (Math.abs(nx - b.wx) > 1 || Math.abs(nz - b.wz) > 1) { b.wx = nx; b.wz = nz; stellen(b); } if (d < WEIT) laden(b); if (b.bau) b.bau.gruppe.visible = d < AN; }
    },
    /** Alles in der Nähe eines Punktes fertig laden (vor dem ersten Bild) */
    sofort(x, z) { this.takt(x, z); return Promise.all(alle.filter(b => b.fern < WEIT).map(laden)); },
    kaesten(x, z, weit, aus) { for (const b of alle) if (b.kaesten && b.fern < weit + b.platz + 40) for (const k of b.kaesten) if (Math.hypot(k[0] - x, k[1] - z) < weit + k[2] + k[3]) aus.push(k); return aus; },
    /** Fußboden eines Gebäudes an dieser Stelle oder -Infinity */
    boden(x, z) {
      let h = -Infinity; for (const b of alle) { if (!b.bau || Math.abs(x - b.wx) > b.platz + 60 || Math.abs(z - b.wz) > b.platz + 60) continue; const [lx, lz] = lokal(b, x, z); for (const [x0, x1, z0, z1, a, e = a, achse] of b.bau.kopf.boden) if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) h = Math.max(h, b.y + a + (e - a) * (achse === 'x' ? (lx - x0) / (x1 - x0) : achse === 'z' ? (lz - z0) / (z1 - z0) : 0)); } return h;
    },
    untergrund(x, z) { for (const b of alle) { if (!b.platte || Math.abs(x - b.wx) > b.platz + 60 || Math.abs(z - b.wz) > b.platz + 60) continue; const [lx, lz] = lokal(b, x, z); for (const [x0, x1, z0, z1, art] of b.platte) if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) return art || 'platte'; } return null; },
    /** Strahlnetze der nahen Gebäude für welt.strahl */
    netze(x, z) { const l = []; for (const b of alle) if (b.bau && b.fern < 170) { b.netz ||= raster(b.bau.meshes.filter(m => m.name !== 'kleber').map(mesh => ({ mesh, stoff: mesh.name })), b.bau.gruppe); l.push(b.netz); } return l; },
    hat: id => !!alle.find(q => q.id === id)?.bau, punkt: (id, name) => alle.find(q => q.id === id)?.bau?.kopf.punkte[name],
    ort(id, name) { const b = alle.find(q => q.id === id), p = b?.bau?.kopf.punkte[name]; if (!p) return b && [b.wx, b.y + 1.2, b.wz]; const [x, z] = welt(b, p[0], p[2]); return [x, b.y + p[1], z]; },
  };
}
