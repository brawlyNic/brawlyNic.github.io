// Kleiner Modellbaukasten für alles, was nur in den Zwischenszenen vorkommt: Station von außen, Lumen, Cockpit, Handschuh.
// Jede Fläche bekommt Metermaß (tuv) für die Plattenfugen, Farbe mit Leuchtkraft und Oberfläche (rau, metall, schaden, Plattengröße).
import * as T from '../three.min.js';

export function wuerfeln(saat) { let s = saat >>> 0; const f = (a = 0, b = 1) => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); }; return f; }
export const farbe = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2)); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export class Bau {
  constructor() { this.P = []; this.N = []; this.U = []; this.F = []; this.E = []; this.m = new T.Matrix4(); this.s = { f: [.5, .5, .5], em: 0, rau: .55, met: .3, weg: 0, tafel: 1, u: 0 }; }
  stil(o) { this.s = { ...this.s, em: 0, weg: 0, ...o, f: typeof o.f === 'string' ? farbe(o.f) : o.f || this.s.f }; return this; }
  bei(x, y, z, rx, ry, rz, tun) {       // verschachteltes Koordinatensystem
    const alt = this.m, o = new T.Object3D(); o.rotation.order = 'YXZ'; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix(); this.m = alt.clone().multiply(o.matrix); tun(this); this.m = alt; return this;
  }
  ecke(p, n, u) {
    const e = this.m.elements, s = this.s;
    this.P.push(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]);
    this.N.push(e[0] * n[0] + e[4] * n[1] + e[8] * n[2], e[1] * n[0] + e[5] * n[1] + e[9] * n[2], e[2] * n[0] + e[6] * n[1] + e[10] * n[2]);
    this.U.push(u[0] + s.u, u[1] + s.u * .37); this.F.push(...s.f, s.em); this.E.push(s.rau, s.met, s.weg, s.tafel);
  }
  flaeche(ps, ns, us) {                 // konvexes Vieleck, Normale aus der Fläche, wenn keine kommt
    const n = ns ? null : norm(kreuz(sub(ps[1], ps[0]), sub(ps[2], ps[0]))), a = n && n.map(Math.abs);
    const uv = us || ps.map(p => a[0] > a[1] && a[0] > a[2] ? [p[2], p[1]] : a[1] > a[2] ? [p[0], p[2]] : [p[0], p[1]]);
    for (let i = 1; i < ps.length - 1; i++) for (const k of [0, i, i + 1]) this.ecke(ps[k], ns ? ns[k] : n, uv[k]);
  }
  kasten(x, y, z, b, h, t, f = 0) {     // Mitte, Maße, Fase
    const X = b / 2, Y = h / 2, Z = t / 2; f = Math.min(f, X * .95, Y * .95, Z * .95);
    const p = (sx, sy, sz, a) => [x + sx * (X - (a === 0 ? 0 : f)), y + sy * (Y - (a === 1 ? 0 : f)), z + sz * (Z - (a === 2 ? 0 : f))];
    const q = l => { const n = kreuz(sub(l[1], l[0]), sub(l[2], l[0])), m = [0, 1, 2].map(a => (l[0][a] + l[1][a] + l[2][a]) / 3); this.flaeche(n[0] * (m[0] - x) + n[1] * (m[1] - y) + n[2] * (m[2] - z) < 0 ? l.reverse() : l); };      // immer nach außen
    for (const s of [1, -1]) {
      q([p(s, -1, 1, 0), p(s, -1, -1, 0), p(s, 1, -1, 0), p(s, 1, 1, 0)]);
      q([p(-1, s, 1, 1), p(1, s, 1, 1), p(1, s, -1, 1), p(-1, s, -1, 1)]);
      q([p(-1, -1, s, 2), p(1, -1, s, 2), p(1, 1, s, 2), p(-1, 1, s, 2)]);
    }
    if (f > 0) {
      for (const a of [1, -1]) for (const c of [1, -1]) {
        q([p(a, c, 1, 0), p(a, c, -1, 0), p(a, c, -1, 1), p(a, c, 1, 1)]);
        q([p(1, a, c, 1), p(-1, a, c, 1), p(-1, a, c, 2), p(1, a, c, 2)]);
        q([p(a, -1, c, 0), p(a, 1, c, 0), p(a, 1, c, 2), p(a, -1, c, 2)]);
        for (const d of [1, -1]) q([p(a, c, d, 0), p(a, c, d, 1), p(a, c, d, 2)]);
      }
    }
    return this;
  }
  huelle(ringe, { glatt = false, vorn = true, hinten = true, wahl = null } = {}) {   // Haut über gleich lange Punktringe. wahl(Ring, Kante) gibt je Fläche einen Stil oder false (weglassen)
    const n = ringe[0].length; let v = 0;
    for (let r = 0; r + 1 < ringe.length; r++) {
      const A = ringe[r], B = ringe[r + 1], dv = Math.hypot(...sub(A[0], B[0])) || .01; let u = 0;
      const na = glatt && ringNormalen(ringe, r), nb = glatt && ringNormalen(ringe, r + 1);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, du = Math.max(Math.hypot(...sub(A[i], A[j])), Math.hypot(...sub(B[i], B[j]))), st = wahl?.(r, i); if (st) this.stil(st); if (st !== false) this.flaeche([A[i], A[j], B[j], B[i]], glatt && [na[i], na[j], nb[j], nb[i]], [[u, v], [u + du, v], [u + du, v + dv], [u, v + dv]]); u += du; }
      v += dv;
    }
    if (hinten) this.flaeche([...ringe[0]].reverse()); if (vorn) this.flaeche([...ringe[ringe.length - 1]]);
    return this;
  }
  dreh(profil, n = 16, glatt = true, deckel = true) {  // Drehkörper um y, Profil [[r, y], …] von unten nach oben. Große Körper bekommen von selbst genug Ecken für einen runden Umriss
    const weit = Math.max(...profil.map(p => p[0])); if (n > 6) n = Math.max(n, weit > 3 ? 72 : weit > .6 ? 48 : weit > .15 ? 24 : n); if (this.sparsam) n = Math.min(n, weit > .6 ? 20 : weit > .1 ? 12 : 6);
    return this.huelle(profil.map(([r, y]) => Array.from({ length: n }, (_, i) => { const w = -i / n * 6.28318; return [Math.cos(w) * Math.max(r, .0005), y, Math.sin(w) * Math.max(r, .0005)]; })), { glatt, vorn: deckel && profil.at(-1)[0] > .001, hinten: deckel && profil[0][0] > .001 });
  }
  /** Reif: geschlossenes Profil um y, außen von unten nach oben */
  reif(profil, n = 48, glatt = false) { if (this.sparsam) n = Math.min(n, 20); return this.huelle([...profil, profil[0]].map(([r, y]) => Array.from({ length: n }, (_, i) => { const w = -i / n * 6.28318; return [Math.cos(w) * r, y, Math.sin(w) * r]; })), { glatt, vorn: false, hinten: false }); }
  zwischen(a, b, tun) {                 // y-Achse von a nach b
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), o = new T.Object3D(); o.position.fromArray(a); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); o.updateMatrix();
    const alt = this.m; this.m = alt.clone().multiply(o.matrix); tun(l); this.m = alt; return this;
  }
  rohr(a, b, r, n = 8, r2 = r) { return this.zwischen(a, b, l => this.dreh([[r, 0], [r2, l]], n)); }
  balken(a, b, d, t = d) { return this.zwischen(a, b, l => this.kasten(0, l / 2, 0, d, l, t)); }
  leitung(punkte, r, n = 7) { for (let i = 1; i < punkte.length; i++) this.rohr(punkte[i - 1], punkte[i], r, n); return this; }
  sdf(d, von, bis, h, faerben) {        // weiche Formen (Handschuh): Oberfläche einer Abstandsfunktion, h = Rasterweite, faerben(p) = eigene Farbe je Ecke (linear)
    const nx = Math.ceil((bis[0] - von[0]) / h), ny = Math.ceil((bis[1] - von[1]) / h), nz = Math.ceil((bis[2] - von[2]) / h), W = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), id = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), V = new Map();
    const ort = (i, j, k) => [von[0] + i * h, von[1] + j * h, von[2] + k * h];
    for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) W[id(i, j, k)] = d(...ort(i, j, k));
    const E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const w = []; for (let a = 0; a < 8; a++) w.push(W[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))]);
      if (w.every(x => x > 0) || w.every(x => x <= 0)) continue;
      let s = [0, 0, 0], n = 0; for (const [a, b] of E) if (w[a] > 0 !== w[b] > 0) { const t = w[a] / (w[a] - w[b]); for (let c = 0; c < 3; c++) s[c] += (a >> c & 1) + t * ((b >> c & 1) - (a >> c & 1)); n++; }
      const p = ort(i + s[0] / n, j + s[1] / n, k + s[2] / n), e = h * .6;
      V.set(id(i, j, k), [p, norm([d(p[0] + e, p[1], p[2]) - d(p[0] - e, p[1], p[2]), d(p[0], p[1] + e, p[2]) - d(p[0], p[1] - e, p[2]), d(p[0], p[1], p[2] + e) - d(p[0], p[1], p[2] - e)])]);
    }
    const quad = (a, b, c, e, um) => { let l = [a, b, c, e].map(x => V.get(x)); if (l.some(x => !x)) return; if (um) l.reverse(); const ab = this.F.length; this.flaeche(l.map(x => x[0]), l.map(x => x[1]), l.map(x => [x[0][0] + x[0][2] * .5, x[0][1]])); if (faerben) [0, 1, 2, 0, 2, 3].forEach((q, i) => { const c = l[q][2] ||= faerben(l[q][0]); for (let k = 0; k < 3; k++) this.F[ab + i * 4 + k] = c[k]; }); };
    for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
      const o = W[id(i, j, k)] <= 0;
      if (o !== W[id(i + 1, j, k)] <= 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !o);
      if (o !== W[id(i, j + 1, k)] <= 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !o);
      if (o !== W[id(i, j, k + 1)] <= 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !o);
    }
    return this;
  }
  netz(material) {
    const g = new T.BufferGeometry(), a = (n, d, g2) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(d), g2));
    a('position', this.P, 3); a('normal', this.N, 3); a('tuv', this.U, 2); a('farbe', this.F, 4); a('eig', this.E, 4);
    this.P = this.N = this.U = this.F = this.E = null; return new T.Mesh(g, material);
  }
}
function ringNormalen(ringe, r) {
  const R = ringe[r], n = R.length, v = ringe[Math.max(0, r - 1)], h = ringe[Math.min(ringe.length - 1, r + 1)];
  return R.map((p, i) => norm(kreuz(sub(R[(i + 1) % n], R[(i + n - 1) % n]), sub(h[i], v[i]))));
}
