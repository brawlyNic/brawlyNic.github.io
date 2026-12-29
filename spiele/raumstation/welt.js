// Strahltest gegen die sichtbare Geometrie des Raums: Einschläge, Granaten, Sichtlinien. Ein Raster je Raum, dazu eines je beweglicher Gruppe (Türen).
import * as T from './three.min.js';

const ZELLE = .3;
/** Dreiecke in ein gleichmäßiges Raster sortiert. liste: [{ mesh, stoff }], bezug: Gruppe, in deren Koordinaten gerechnet wird */
export function raster(liste, bezug) {
  let n = 0; for (const { mesh } of liste) n += (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3;
  const p = new Float32Array(n * 9), art = new Uint8Array(n), stoffe = [], v = new T.Vector3(), zurueck = new T.Matrix4().copy(bezug.matrixWorld).invert(), m = new T.Matrix4();
  let o = 0; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const { mesh, stoff } of liste) {
    m.multiplyMatrices(zurueck, mesh.matrixWorld); const a = mesh.geometry.attributes.position, ix = mesh.geometry.index, ecken = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); ecken[i * 3] = v.x; ecken[i * 3 + 1] = v.y; ecken[i * 3 + 2] = v.z; }
    let s = stoffe.indexOf(stoff); if (s < 0) s = stoffe.push(stoff) - 1;
    for (let i = 0, z = ix ? ix.count : a.count; i < z; i += 3, o++) { art[o] = s; for (let k = 0; k < 3; k++) { const e = (ix ? ix.array[i + k] : i + k) * 3; for (let q = 0; q < 3; q++) { const w = p[o * 9 + k * 3 + q] = ecken[e + q]; if (w < lo[q]) lo[q] = w; if (w > hi[q]) hi[q] = w; } } }
  }
  for (let q = 0; q < 3; q++) { lo[q] -= .01; hi[q] += .01; }
  const [nx, ny, nz] = [0, 1, 2].map(q => Math.max(1, Math.ceil((hi[q] - lo[q]) / ZELLE))), anfang = new Uint32Array(nx * ny * nz + 1);
  const grenze = new Uint16Array(n * 6), max = [nx, ny, nz];
  for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) {
    const a = p[i * 9 + q], b = p[i * 9 + 3 + q], c = p[i * 9 + 6 + q];
    grenze[i * 6 + q] = Math.max(0, Math.floor((Math.min(a, b, c) - lo[q]) / ZELLE - 1e-3)); grenze[i * 6 + 3 + q] = Math.min(max[q] - 1, Math.floor((Math.max(a, b, c) - lo[q]) / ZELLE + 1e-3));
  }
  const jede = f => { for (let i = 0; i < n; i++) { const g = i * 6; for (let z = grenze[g + 2]; z <= grenze[g + 5]; z++) for (let y = grenze[g + 1]; y <= grenze[g + 4]; y++) for (let x = grenze[g]; x <= grenze[g + 3]; x++) f((z * ny + y) * nx + x, i); } };
  jede(c => anfang[c + 1]++); for (let i = 1; i < anfang.length; i++) anfang[i] += anfang[i - 1];
  const inhalt = new Uint32Array(anfang[anfang.length - 1]), voll = anfang.slice(); jede((c, i) => { inhalt[voll[c]++] = i; });

  /** o, d in Koordinaten der Gruppe. Liefert Abstand oder unendlich, Treffer steht in letzte */
  const f = {
    bezug, letzte: -1, stoff: i => stoffe[art[i]], normale(i, aus) { const q = i * 9, ax = p[q + 3] - p[q], ay = p[q + 4] - p[q + 1], az = p[q + 5] - p[q + 2], bx = p[q + 6] - p[q], by = p[q + 7] - p[q + 1], bz = p[q + 8] - p[q + 2]; return aus.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx).normalize(); },
    strahl(ox, oy, oz, dx, dy, dz, weite) {
      const O = [ox, oy, oz], D = [dx, dy, dz]; let t0 = 0, t1 = weite;
      for (let q = 0; q < 3; q++) { if (Math.abs(D[q]) < 1e-9) { if (O[q] < lo[q] || O[q] > hi[q]) return Infinity; continue; } let a = (lo[q] - O[q]) / D[q], b = (hi[q] - O[q]) / D[q]; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
      if (t0 > t1) return Infinity;
      const c = [0, 0, 0], schritt = [0, 0, 0], naechst = [0, 0, 0], je = [0, 0, 0];
      for (let q = 0; q < 3; q++) {
        c[q] = Math.max(0, Math.min(max[q] - 1, Math.floor((O[q] + D[q] * t0 - lo[q]) / ZELLE))); schritt[q] = D[q] > 0 ? 1 : -1;
        if (Math.abs(D[q]) < 1e-9) { naechst[q] = je[q] = Infinity; } else { je[q] = ZELLE / Math.abs(D[q]); naechst[q] = (lo[q] + (c[q] + (D[q] > 0 ? 1 : 0)) * ZELLE - O[q]) / D[q]; }
      }
      let best = weite, wer = -1;
      for (;;) {
        const z = (c[2] * ny + c[1]) * nx + c[0];
        for (let k = anfang[z]; k < anfang[z + 1]; k++) {
          const i = inhalt[k], q = i * 9, e1x = p[q + 3] - p[q], e1y = p[q + 4] - p[q + 1], e1z = p[q + 5] - p[q + 2], e2x = p[q + 6] - p[q], e2y = p[q + 7] - p[q + 1], e2z = p[q + 8] - p[q + 2];
          const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det > -1e-12 && det < 1e-12) continue;
          const inv = 1 / det, sx = ox - p[q], sy = oy - p[q + 1], sz = oz - p[q + 2], u = (sx * hx + sy * hy + sz * hz) * inv; if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = (dx * qx + dy * qy + dz * qz) * inv; if (w < 0 || u + w > 1) continue;
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 1e-4 && t < best) { best = t; wer = i; }
        }
        const a = naechst[0] < naechst[1] ? (naechst[0] < naechst[2] ? 0 : 2) : naechst[1] < naechst[2] ? 1 : 2;
        if (naechst[a] > best || naechst[a] > t1) break;
        c[a] += schritt[a]; if (c[a] < 0 || c[a] >= max[a]) break; naechst[a] += je[a];
      }
      f.letzte = wer; return wer < 0 ? Infinity : best;
    },
  };
  return f;
}

export function weltstrahlen(spiel) {
  let netze = [], hier = null;
  const o = new T.Vector3(), d = new T.Vector3(), m = new T.Matrix4();
  const welt = {
    /** Nach jedem Raumwechsel. Zusätzlich zählt alles in raum.gruppe mit userData.fest = 'glas' | 'metall' | 'weich' | ... */
    raum(r) {
      hier = r;
      const gruppen = new Map(), bewegt = new Set(Object.values(r.beweglich));
      const dazu = (mesh, stoff) => { let b = r.gruppe; for (let e = mesh.parent; e; e = e.parent) if (bewegt.has(e)) { b = e; break; } if (!gruppen.has(b)) gruppen.set(b, []); gruppen.get(b).push({ mesh, stoff }); };
      r.gruppe.updateMatrixWorld(true);
      for (const x of r.meshes) if (x.name !== 'kleber') dazu(x, x.name === 'schirm' ? 'glas' : x.name);
      r.gruppe.traverse(x => { if (x.isMesh && x.userData.fest) dazu(x, x.userData.fest); });
      netze = [...gruppen].map(([b, l]) => raster(l, b));
    },
    /** Nächster Punkt der Raumgeometrie: { abstand, punkt, normale, stoff } oder null. richtung muss normiert sein */
    strahl(ursprung, richtung, weite = 100) {
      let best = weite, netz = null, i = -1;
      for (const n of hier?.netze ? netze.concat(hier.netze()) : netze) {
        if (!n.bezug.visible || n.bezug.userData.offen) continue;      // offen: Loch im Eis, siehe raeume/schlucht.js
        m.copy(n.bezug.matrixWorld).invert(); o.copy(ursprung).applyMatrix4(m); d.copy(richtung).transformDirection(m);
        const t = n.strahl(o.x, o.y, o.z, d.x, d.y, d.z, best); if (t < best) { best = t; netz = n; i = n.letzte; }
      }
      const grund = hier?.strahl?.(ursprung, richtung, best);           // offene Welt: Boden und Felsen
      if (grund) return { ...grund, punkt: new T.Vector3().copy(ursprung).addScaledVector(richtung, grund.abstand) };
      if (!netz) return null;
      const normale = netz.normale(i, new T.Vector3()).transformDirection(netz.bezug.matrixWorld); if (normale.dot(richtung) > 0) normale.negate();
      return { abstand: best, punkt: new T.Vector3().copy(ursprung).addScaledVector(richtung, best), normale, stoff: netz.stoff(i) };
    },
    /** Freie Sicht zwischen zwei Punkten? */
    frei(a, b) { const r = new T.Vector3().subVectors(b, a), l = r.length(); return l < .02 || !welt.strahl(a, r.divideScalar(l), l - .01); },
  };
  spiel.an('raum', r => welt.raum(r));
  return welt;
}
