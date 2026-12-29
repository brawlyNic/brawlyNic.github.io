// Gelände der Eiswelt: eine Höhenformel, die nach UMFANG Metern in beide Richtungen nahtlos von vorn beginnt. Ohne 3D, läuft auch in Node.
import { UMFANG, ORTE, PISTEN } from './orte.js';

export const SEE = -7;                       // zugefrorene Seen liegen alle auf dieser Höhe
const stufe = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const modulo = v => { const r = v % UMFANG; return r < 0 ? r + UMFANG : r; };
/** Kürzester Weg von a nach b auf der runden Welt (−UMFANG/2 bis UMFANG/2) */
export const spanne = (a, b) => { const d = modulo(b - a); return d > UMFANG / 2 ? d - UMFANG : d; };

// ---------- Rauschen, das sich wiederholt ----------
const P = new Uint8Array(512), GX = new Float32Array(256), GZ = new Float32Array(256);
{ let s = 20391; const zufall = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1327217885 | 0, (s >>> 8 & 65535) / 65536); const a = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = zufall() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255];
  for (let i = 0; i < 256; i++) { const w = i / 256 * Math.PI * 2; GX[i] = Math.cos(w); GZ[i] = Math.sin(w); } }
/** Verlaufsrauschen, etwa −1 bis 1. masche: Größe in Metern, muss UMFANG teilen */
export function rausch(x, z, masche, saat = 0) {
  const n = UMFANG / masche, u = x / masche, v = z / masche, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const i0 = ((i % n) + n) % n, j0 = ((j % n) + n) % n, i1 = i0 + 1 === n ? 0 : i0 + 1, j1 = j0 + 1 === n ? 0 : j0 + 1;
  const h = (p, q) => P[P[P[(p + saat * 37) & 255] + (q & 255)] + ((p >> 8) * 7 + (q >> 8) * 13 + saat & 255)];
  const s = a * a * a * (a * (a * 6 - 15) + 10), t = b * b * b * (b * (b * 6 - 15) + 10), g = (k, p, q) => GX[k] * p + GZ[k] * q;
  const o = g(h(i0, j0), a, b), r = g(h(i1, j0), a - 1, b), l = g(h(i0, j1), a, b - 1), e = g(h(i1, j1), a - 1, b - 1);
  return ((o + (r - o) * s) * (1 - t) + (l + (e - l) * s) * t) * 1.5;
}

// ---------- Pisten ----------
const ZELLE = 128, ZN = UMFANG / ZELLE, raster = new Map(); export const strecken = [];
{ const weich = p => { const a = []; for (let k = 0; k < p.length - 1; k++) { const [A, B, C, D] = [p[Math.max(0, k - 1)], p[k], p[k + 1], p[Math.min(p.length - 1, k + 2)]], n = Math.ceil(Math.hypot(C[0] - B[0], C[1] - B[1]) / 40);
    for (let i = 0; i < n; i++) { const t = i / n; a.push([0, 1].map(q => .5 * (2 * B[q] + (C[q] - A[q]) * t + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * t * t + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * t ** 3))); } } a.push(p.at(-1)); return a; };
  for (const w of PISTEN) {
    const l = weich(w.map(q => typeof q === 'string' ? [ORTE[q].x, ORTE[q].z] : q)); strecken.push(l);
    for (let k = 0; k + 1 < l.length; k++) { const [ax, az] = l[k], [bx, bz] = l[k + 1]; const R = 30;
      for (let i = Math.floor((Math.min(ax, bx) - R) / ZELLE); i <= Math.floor((Math.max(ax, bx) + R) / ZELLE); i++) for (let j = Math.floor((Math.min(az, bz) - R) / ZELLE); j <= Math.floor((Math.max(az, bz) + R) / ZELLE); j++) { const s = ((i % ZN) + ZN) % ZN * ZN + ((j % ZN) + ZN) % ZN; if (!raster.has(s)) raster.set(s, []); raster.get(s).push([ax, az, bx - ax, bz - az]); } }
  } }
/** Abstand zur Mitte der nächsten Piste, höchstens 30 */
export function piste(x, z) {
  x = modulo(x); z = modulo(z); const l = raster.get(Math.floor(x / ZELLE) * ZN + Math.floor(z / ZELLE)); if (!l) return 30; let d = 900;
  for (const [ax, az, dx, dz] of l) { const px = spanne(ax, x), pz = spanne(az, z), t = Math.max(0, Math.min(1, (px * dx + pz * dz) / (dx * dx + dz * dz))), ex = px - dx * t, ez = pz - dz * t, q = ex * ex + ez * ez; if (q < d) d = q; }
  return Math.sqrt(d);
}

// ---------- Höhe ----------
const sanft = (x, z) => 15 * rausch(x, z, 1536, 1) + 11 * rausch(x, z, 768, 2) + 5 * rausch(x, z, 384, 3) + 5;
/** Wo Gebirge steht: 0 in den Ebenen, 1 im Hochland */
export const gebirge = (x, z) => stufe(.08, .5, rausch(x, z, 1536, 4) + .45 * rausch(x, z, 512, 5));
const plaetze = Object.entries(ORTE).map(([id, o]) => ({ id, ...o, y: Math.max(SEE + 3, sanft(o.x, o.z) + (id === 'sternwarte' ? 38 : 0)), auslauf: id === 'sternwarte' ? 170 : 70 }));
for (const p of plaetze) ORTE[p.id].y = p.y;

function roh(x, z, fein) {
  const s = sanft(x, z), d = piste(x, z), weg = stufe(26, 6, d), m = gebirge(x, z); let h = s;
  if (m > .001) {                             // Grate: scharf oben, breit unten, so kommt man zwischen ihnen durch
    let g = 0, a = 1, f = 1; const bx = x + 46 * rausch(x, z, 192, 6), bz = z + 46 * rausch(x, z, 192, 7);
    for (let o = 0, w = 512; o < (fein ? 5 : 4); o++, w /= 2) { const n = 1 - Math.abs(rausch(bx, bz, w, 8 + o)); g += n * n * a * f; f = Math.min(1, n * 1.15); a *= .44; }
    h += m * Math.max(0, g - .62) * 118 * (1 - weg * .86);
  }
  h += (4.2 * rausch(x, z, 96, 14) + 1.3 * rausch(x, z, 32, 15)) * (1 - weg * .85);
  const p = stufe(.12, .4, rausch(x, z, 512, 23)) * (1 - weg);       // aufgeschobene Eisrücken in den Ebenen
  if (p > .01) { const n = 1 - Math.abs(rausch(x + 9 * rausch(x, z, 48, 24), z, 128, 25)) * 3.2; if (n > 0) h += p * n * n * (3.2 + 2 * rausch(x, z, 24, 26)); }
  if (h < SEE + 2.2) { const t = (h - SEE) / 2.2; h = t <= -1 ? SEE : SEE + .55 * (t + 1) * (t + 1); }     // Ufer laufen flach in den See aus
  if (fein && h > SEE + .02) { const k = Math.min(1, (h - SEE) * .7) * (1 - weg * .7); h += k * (.30 * rausch(x + z, z, 12, 16) + .09 * rausch(x, z + x, 4, 17)); h -= weg * (.17 * stufe(.75, .15, Math.abs(d - 1.0))) - weg * .28 * stufe(1.6, 0, Math.abs(d - 4.2)); }
  return h;
}
/** Bodenhöhe an jeder Stelle, x und z dürfen beliebig weit laufen */
export function hoehe(x, z, fein = true) {
  let nah = null, k = 0; for (const p of plaetze) { const dx = Math.abs(spanne(p.x, x)); if (dx > p.platz + p.auslauf) continue; const d = Math.hypot(dx, spanne(p.z, z)), w = stufe(p.platz + p.auslauf, p.platz, d); if (w > k) { k = w; nah = p; } }
  if (k === 1) return nah.y; const h = roh(x, z, fein); return nah ? h + (nah.y - h) * k : h;
}
/** Liefert [x, y, z] der Bodennormalen */
export function normale(x, z, e = .6) { const a = hoehe(x - e, z) - hoehe(x + e, z), b = hoehe(x, z - e) - hoehe(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, 2 * e / l, b / l]; }
/** Anteile je Ecke für natur.js: Schnee, Eis, Ruß, Geflecht. ny: Steilheit (1 = eben) */
export function anteile(x, z, h, ny, aus = [0, 0, 0, 0]) {
  const see = stufe(SEE + .5, SEE + .05, h), blank = stufe(.30, .52, rausch(x, z, 256, 20) + .35 * rausch(x, z, 48, 21)) * stufe(.93, .99, ny), wind = rausch(x, z, 64, 22);
  aus[1] = Math.max(see, blank * .8); aus[0] = Math.max(0, stufe(.60, .84, ny + wind * .06) * (1 - .82 * see) - .55 * blank); if (see > .5) aus[0] = Math.max(0, wind * 1.1 - .12); aus[2] = aus[3] = 0;
  const d = piste(x, z); if (d < 4) { const w = stufe(3.6, 2, d); aus[1] = Math.max(aus[1] * (1 - w), .34 * w); aus[0] = Math.max(aus[0], .62 * w); } return aus;
}
const HILF = [0, 0, 0, 0];
export function untergrund(x, z) {
  for (const p of plaetze) if (p.boden && Math.hypot(spanne(p.x, x), spanne(p.z, z)) < p.boden) return 'platte';
  const h = hoehe(x, z), a = anteile(x, z, h, normale(x, z)[1], HILF); return a[0] > .45 ? 'schnee' : a[1] > .45 ? 'eis' : 'fels';
}
