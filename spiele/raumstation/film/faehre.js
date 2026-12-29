// Fähre Nyx 7: das alte Pendelschiff im Weltraumhafen, mit dem Jona, Edda und Lotse entkommen. 15 m lang, Bug zeigt nach -z, die Füße stehen auf y = 0.
// Dasselbe Modell steht in der Halle (raeume/hafen.py über faehre.npz, siehe werkzeug/raumstation/lumenmodell.mjs) und fliegt in s21.
import { Bau, wuerfeln } from './bau.js';

/** Düsen hinten, vier Hubdüsen unten, Tür (links), Positionslichter */
export const FDUESEN = [[-2.45, 3.35, 7.2], [2.45, 3.35, 7.2]], HUB = [[-1.25, 1.3, -3.4], [1.25, 1.3, -3.4], [-1.45, 1.3, 3.4], [1.45, 1.3, 3.4]], FTUER = [-2.35, 2.0, -3.75], FPOSITION = [[-6.32, 3.95, 6.0], [6.32, 3.95, 6.0]];
const WEISS = '#d3d5d0', HELL = '#dfe0db', GRAU = '#8b9497', DUNKEL = '#2b3135', KOHLE = '#16191b', PETROL = '#1d5562', GELB = '#dba02c', STAHL = '#8c918f', G = Math.PI / 180;
// Rumpf: z, halbe Breite, Unterkante, Oberkante
const RUMPF = [[-7.95, .22, 2.02, 2.34], [-7.6, .74, 1.76, 2.62], [-7.0, 1.18, 1.56, 2.96], [-6.3, 1.52, 1.42, 3.34], [-5.4, 1.84, 1.33, 3.98], [-4.7, 2.0, 1.30, 4.22], [-4.4, 2.05, 1.30, 4.27], [-3.1, 2.14, 1.30, 4.34], [-1, 2.18, 1.30, 4.36], [2, 2.18, 1.30, 4.36], [4.2, 2.08, 1.36, 4.24], [5.6, 1.82, 1.58, 3.96], [6.5, 1.5, 1.86, 3.6]], N = 24;
const mass = z => { let i = 0; while (i < RUMPF.length - 2 && z > RUMPF[i + 1][0]) i++; const a = RUMPF[i], b = RUMPF[i + 1], k = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(q => a[q] + (b[q] - a[q]) * k); };
/** Punkt auf der Haut: w = 0 rechts, 90 oben, -90 unten, aus = Abstand nach außen */
function haut(z, w, aus = 0) {
  const [b, u, o] = mass(z), m = u + (o - u) * .40, c = Math.cos(w * G), s = Math.sin(w * G), h = s > 0 ? o - m : m - u, e = s > 0 ? .86 : .62, x = Math.sign(c) * Math.abs(c) ** .74 * b, y = m + Math.sign(s) * Math.abs(s) ** e * h, n = Math.hypot(x / (b * b), (y - m) / (h * h)) || 1; return [x + x / (b * b) / n * aus, y + (y - m) / (h * h) / n * aus, z];
}
/** Winkel auf der Flanke zu einer Höhe */
const hoch = (z, y) => { const [, u, o] = mass(z), m = u + (o - u) * .40, q = (y - m) / (y > m ? o - m : m - u); return Math.asin(Math.sign(q) * Math.min(1, Math.abs(q)) ** (1 / (y > m ? .86 : .62))) / G; };
/** Weiche Normale der Haut */
const norm = (z, w) => { const q = haut(z, w), a = haut(z, w, 1), v = haut(z - .4, w), h = haut(z + .4, w), n = [a[0] - q[0], a[1] - q[1], 0]; n[2] = -((h[0] - v[0]) * n[0] + (h[1] - v[1]) * n[1]) / Math.max(.2, h[2] - v[2]); const l = Math.hypot(...n) || 1; return n.map(x => x / l); };
const aussen = (b, p, ns) => { const n = p.length, us = p.map(q => [q[2], q[1]]), m = [0, 1, 2].map(i => p.reduce((s, q) => s + q[i], 0) / n), u = [0, 1, 2].map(i => p[1][i] - p[0][i]), v = [0, 1, 2].map(i => p[2][i] - p[0][i]), [, un, ob] = mass(m[2]), my = un + (ob - un) * .4, nz = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2]]; nz[0] * m[0] + nz[1] * (m[1] - my) < 0 ? b.flaeche([...p].reverse(), ns && [...ns].reverse(), ns && us.reverse()) : b.flaeche(p, ns, ns && us); };
/** Blech auf der Haut zwischen zwei Tiefen und zwei Winkeln, mit Kanten */
function blech(b, z0, z1, w0, w1, d = .035, nw = Math.max(1, Math.round((w1 - w0) / 12))) {
  const f = .012, W = i => w0 + (w1 - w0) * i / nw, P = (z, w, a) => haut(z, w, a);
  for (let i = 0; i < nw; i++) { const a = W(i), c = W(i + 1); aussen(b, [P(z0 + f, a, d), P(z1 - f, a, d), P(z1 - f, c, d), P(z0 + f, c, d)], [norm(z0, a), norm(z1, a), norm(z1, c), norm(z0, c)]); for (const [z, q, v] of [[z0, z0 + f, -1], [z1, z1 - f, 1]]) { const l = [P(z, a, 0), P(z, c, 0), P(q, c, d), P(q, a, d)]; b.flaeche(v * w1 > v * w0 ? l.reverse() : l); } }
  for (const [w, v] of [[w0, -1], [w1, 1]]) { const l = [P(z0, w, 0), P(z1, w, 0), P(z1 - f, w, d), P(z0 + f, w, d)]; b.flaeche(v > 0 ? l.reverse() : l); }
}
// Buchstaben aus Strichen auf einem Raster 4 breit, 6 hoch
const SCHRIFT = { N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]], Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 3, 2, 0]], X: [[0, 0, 4, 6], [0, 6, 4, 0]], 7: [[0, 6, 4, 6], [4, 6, 1.4, 0]], '-': [[.6, 3, 3.4, 3]] };
function schrift(b, s, text, z, y, h) {      // s: Seite, z: Mitte
  const e = h / 6, l = text.length * 5.6 - 1.6, d = .55; [...text].forEach((t, i) => (SCHRIFT[t] || []).forEach(([x0, y0, x1, y1]) => { const v = [x1 - x0, y1 - y0], q = Math.hypot(...v), n = [-v[1] / q * d, v[0] / q * d], a = [v[0] / q * d, v[1] / q * d], P = (px, py) => { const zz = z + s * -((px + i * 5.6 - l / 2) * e), yy = y + py * e; return haut(zz, s > 0 ? hoch(zz, yy) : 180 - hoch(zz, yy), .052); }; const A = [x0 - a[0], y0 - a[1]], B = [x1 + a[0], y1 + a[1]]; for (let k = 0; k < 4; k++) { const I = t => [A[0] + (B[0] - A[0]) * t / 4, A[1] + (B[1] - A[1]) * t / 4], c = I(k), e2 = I(k + 1); aussen(b, [P(c[0] + n[0], c[1] + n[1]), P(e2[0] + n[0], e2[1] + n[1]), P(e2[0] - n[0], e2[1] - n[1]), P(c[0] - n[0], c[1] - n[1])]); } }));
}
const profil = (x, y, v, h, d, n = 7) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, q = d * 1.9 * Math.sqrt(t + .002) * (1 - t) ** .9 + .012; o.push([x, y + q * .62, v + (h - v) * t]); } for (let i = n; i > 0; i--) { const t = i / n, q = d * 1.9 * Math.sqrt(t) * (1 - t) ** .9 + .012; o.push([x, y - q * .38, v + (h - v) * t]); } return o; };

export function faehre(stoff, { offen = false, grob = false, beine = true } = {}) {
  const b = new Bau(), z = wuerfeln(77), fein = !grob; b.sparsam = grob;
  const LACK = { f: WEISS, tafel: .6, met: .12, rau: .46 }, HITZE = { f: '#24292c', tafel: .35, met: .1, rau: .75 }, ton = () => { const p = z(); return { f: p < .6 ? WEISS : p < .82 ? HELL : p < .93 ? '#bfc3c0' : GRAU, tafel: -1, met: .13, rau: .44 + z(0, .1) }; };
  // Haut darunter, links ist die Türöffnung ausgespart
  b.huelle(RUMPF.map(r => Array.from({ length: N }, (_, i) => haut(r[0], i * 15))), { hinten: true, vorn: true, wahl: (r, i) => { const m = (i + .5) * 15, w = m > 180 ? m - 360 : m; if (r === 6 && w > 135 && w < 180) return false; if (r === 6 && (w < -165)) return false; return w < -24 && w > -156 ? HITZE : { ...LACK, f: '#5a6266' }; } });
  // Bleche: Dach, Schulter, Flanke. Am Bug kürzer, um die Scheiben herum frei
  for (const [w0, w1] of [[62, 90], [90, 118], [34, 61.2], [118.8, 146], [4, 33.2], [146.8, 176], [-23, 3.2], [176.8, 203]]) for (let q = -7.4; q < 6.2;) {
    const tuer = w0 > 118 && q >= -4.5 && q < -3.1 && w1 > 135; let l = Math.min(q < -5.4 ? .62 : z(.85, 1.65), 6.3 - q); if (w0 > 118 && q < -4.4 && q + l > -4.4) l = -4.4 - q; if (tuer && q >= -4.41) { q = -3.1; continue; }
    const seite = w0 >= -23 && w1 <= 33.3 || w0 >= 146, scheibe = q + l > -6.35 && q < -4.86 && w0 > 3 && w1 < 177 && !(w0 === 4 || w0 === 146.8); if (l < .1) { q += l; continue; } if (!scheibe) { b.stil(seite && w0 !== 4 && w0 !== 146.8 ? { ...ton(), f: PETROL, rau: .5 } : ton()); blech(b, q + .008, q + l - .012, w0, w1, .035); if (fein && z() < .6) { b.stil({ f: '#73787a', met: .7, tafel: -1, rau: .4 }); for (const a of [w0 + 2, w1 - 2]) for (const c of [q + .08, q + l - .09]) blech(b, c - .018, c + .018, a - .5, a + .5, .043, 1); } } q += l;
  }
  // Hitzekacheln
  for (const s of [0, 1]) for (let q = -7.3; q < 6; q += .74) for (const [a, c] of [[-41, -25], [-58, -42], [-74, -59], [-90, -75]]) { const f = z(.75, 1.2); b.stil({ f: [.020 * f, .024 * f, .027 * f], tafel: -1, met: .05, rau: .78 }); const w = s ? [-180 - c, -180 - a] : [a, c]; blech(b, q + .01, Math.min(6.1, q + .725), w[0], w[1], .028, 1); }
  // Gelbe Linie über dem Petrolband
  for (const w of [3.7, 175.7]) for (const [a, c] of w > 90 ? [[-7.3, -4.45], [-3.05, 6.2]] : [[-7.3, 6.2]]) { b.stil({ f: GELB, tafel: -1, rau: .5 }); for (let q = a; q < c - .05; q += 1.2) blech(b, q, Math.min(c, q + 1.19), w, w + .9, .046, 1); }
  // ----- Kanzel: Rahmen dunkel, fünf Scheiben
  b.stil({ f: '#1d2225', tafel: -1, met: .5, rau: .4 }); for (const [v, h] of [[-6.42, -6.0], [-6.0, -5.4], [-5.4, -4.84]]) blech(b, v, h, 32, 148, .05, 12);
  for (const [a, c, v, h] of [[73, 88.6, -6.26, -5.02], [91.4, 107, -6.26, -5.02], [54, 71, -6.22, -5.0], [109, 126, -6.22, -5.0], [35.5, 52, -6.05, -4.98], [128, 144.5, -6.05, -4.98]]) { b.stil({ f: '#0b1a24', em: 0, tafel: -1, met: .75, rau: .07 }); for (let i = 0; i < 4; i++) blech(b, v + (h - v) * i / 4 - .012, v + (h - v) * (i + 1) / 4 + .012, a, c, .075, 4); b.stil({ f: '#ffb560', em: .5, tafel: -1 }); blech(b, h - .16, h - .10, a + 2, c - 2, .086, 3); }
  b.stil({ f: STAHL, met: .8, tafel: -1, rau: .3 }); for (const w of [80, 100]) { const p = haut(-6.34, w, .08), q = haut(-5.4, w + (w > 90 ? 9 : -9), .085); b.rohr(p, q, .016, 6); }      // Wischer
  // Fensterreihe der Kabine
  for (const s of [0, 1]) for (let i = 0; i < 6; i++) { const q = -2.5 + i * .82, w = [17, 30]; const [a, c] = s ? [180 - w[1], 180 - w[0]] : w; b.stil({ f: DUNKEL, tafel: -1, met: .5, rau: .4 }); blech(b, q - .24, q + .24, a - 2.6, c + 2.6, .055, 2); b.stil(i === 3 && s ? { f: '#0b1a24', tafel: -1, rau: .08, met: .7 } : { f: '#ffca8c', em: 1.5, tafel: -1 }); blech(b, q - .17, q + .17, a, c, .062, 2); }
  b.stil({ f: HELL, tafel: -1, rau: .5 }); for (const s of [1, -1]) schrift(b, s, 'NYX-7', s > 0 ? -.2 : .3, 1.93, .52);
  // ----- Tür links: Kammer mit Licht, Rahmen und Treppe
  const [b0] = mass(-3.75), TX = -b0, F0 = 1.86;
  b.stil({ f: '#c9b58e', em: offen ? .5 : .1, tafel: .4, rau: .7 }); b.kasten(TX + 1.32, F0 + 1.0, -3.75, .06, 2.1, 1.5); b.stil({ f: '#a69a80', em: offen ? .16 : .05, tafel: .4, rau: .7 }); for (const [q, v] of [[-4.42, 1], [-3.08, -1]]) { const l = [[TX + 1.32, 3.86, q], [TX + 1.32, F0, q]]; for (let w = 194; w >= 135; w -= 9.8) l.push(haut(q, w)); b.flaeche(v < 0 ? l : l.reverse()); } b.kasten(-1.2, 3.88, -3.75, .84, .05, 1.36); b.stil({ f: '#50585b', tafel: .3, met: .5 }); b.kasten(TX + .66, F0 - .03, -3.75, 1.36, .08, 1.5);
  b.stil({ f: '#fff0d0', em: offen ? 7 : 1, tafel: -1 }); b.kasten(-1.2, 3.84, -3.75, .5, .03, .9); b.stil({ f: PETROL, tafel: -1, rau: .5 }); b.kasten(TX + 1.27, F0 + .82, -3.75, .05, 1.6, .8, .02); b.stil({ f: '#ffb560', em: 2.5, tafel: -1 }); b.kasten(TX + 1.23, F0 + 1.3, -3.75, .02, .18, .34);
  b.stil({ f: GELB, tafel: -1, rau: .5 }); for (const q of [-4.4, -3.1]) blech(b, q - .05, q + .05, 135, 194, .07, 5); blech(b, -4.45, -3.05, 132, 135, .07, 1); blech(b, -4.45, -3.05, 194, 197, .07, 1);
  if (offen) {
    b.stil({ f: '#565f63', met: .5, tafel: -1, rau: .5 }); for (let i = 0; i < 7; i++) b.kasten(TX - .02 - i * .26, F0 - .16 - i * .25, -3.75, .28, .05, 1.04, .012); b.stil({ f: DUNKEL, met: .6, tafel: -1 }); for (const q of [-4.3, -3.2]) b.balken([TX + .1, F0 - .12, q], [TX - 1.75, F0 - 1.84, q], .06, .16);
    b.stil({ f: GELB, tafel: -1, rau: .45 }); for (const q of [-4.32, -3.18]) { b.leitung([[TX - .02, F0 + .9, q], [TX - 1.72, F0 - .86, q], [TX - 1.72, F0 - 1.7, q]], .024, 8); b.rohr([TX - .9, F0 - .05, q], [TX - .9, F0 - .95, q], .018, 8); }
    b.stil({ ...LACK, tafel: -1 }); b.bei(TX - .10, F0 + .98, -2.42, 0, 0, 0, () => { b.kasten(0, 0, 0, .10, 1.9, 1.22, .04); b.stil({ f: '#0b1a24', tafel: -1, rau: .08, met: .7 }); b.kasten(-.055, .45, 0, .01, .36, .36, .004); b.stil({ f: STAHL, met: .8, tafel: -1, rau: .3 }); b.rohr([-.1, -.2, .42], [-.1, .25, .42], .02, 8); });
  } else { b.stil({ ...LACK, tafel: -1 }); blech(b, -4.36, -3.14, 136, 193, .02, 6); b.stil({ f: '#0b1a24', tafel: -1, rau: .08, met: .7 }); blech(b, -3.93, -3.57, 146, 158, .03, 1); }
  // ----- Flügel mit hochgezogenen Spitzen
  for (const s of [-1, 1]) {
    const m = l => s > 0 ? l : l.map(([x, y, q]) => [-x, y, q]).reverse(), R = [[1.7, 2.02, .1, 6.1, .30], [2.5, 1.98, 1.05, 6.1, .25], [4.1, 1.88, 2.75, 6.12, .17], [5.55, 1.82, 4.15, 6.2, .10], [5.9, 1.98, 4.5, 6.28, .085]].map(q => m(profil(...q))); b.stil({ ...LACK, f: WEISS, tafel: .55 }); b.huelle(s > 0 ? R : R, { vorn: true, hinten: true, wahl: (r, i) => ({ ...LACK, f: r === 3 ? GELB : r === 2 ? PETROL : WEISS, tafel: .55 }) });
    const W = [[5.9, 1.98, 4.5, 6.28], [6.12, 2.7, 4.98, 6.42], [6.34, 3.9, 5.6, 6.62]].map(([x, y, v, h]) => m([[x - .05, y, v + .1], [x - .06, y, (v + h) / 2], [x, y, h], [x + .05, y, (v + h) / 2], [x + .04, y, v + .1], [x, y, v]])); b.huelle(W, { wahl: r => ({ ...LACK, f: r ? PETROL : WEISS, tafel: -1 }) });
    b.stil({ f: DUNKEL, tafel: -1, met: .5 }); for (const [a, c] of [[2.4, 3.7], [3.8, 5.2]]) b.balken([s * a, 2.07 - a * .012, 5.62], [s * c, 2.05 - c * .02, 5.72], .035, .05); b.stil({ f: GRAU, met: .5, tafel: -1, rau: .45 }); if (fein) for (let i = 0; i < 7; i++) b.kasten(s * (2.65 + i * .42), 2.03 - i * .02, 4.6 + i * .06, .30, .05, .7 - i * .04, .015);
    b.stil({ f: s < 0 ? '#ff2413' : '#1cff5e', em: 10, tafel: -1 }); b.kasten(s * 6.34, 3.95, 6.05, .07, .1, .4, .02);
    // ----- Triebwerk
    b.stil({ ...LACK, f: GRAU, met: .4 }); b.kasten(s * 1.95, 3.0, 4.0, .9, .7, 2.6, .14);
    b.bei(s * 2.45, 3.35, 0, 1.5708, 0, 0, () => {   // y zeigt nach hinten
      b.stil({ f: KOHLE, met: .5, tafel: -1, rau: .6 }); b.dreh([[.02, 1.95], [.16, 1.8], [.24, 2.1], [.24, 2.4]], 24); b.dreh([[.62, 2.35], [.02, 2.36]].reverse(), 40, true, false); b.stil({ f: STAHL, met: .85, tafel: -1, rau: .3 }); for (let i = 0; i < (fein ? 18 : 9); i++) { const w = i / (fein ? 18 : 9) * 6.283; b.bei(Math.cos(w) * .43, 2.2, Math.sin(w) * .43, 0, -w, .6, () => b.kasten(0, 0, 0, .40, .04, .09)); }
      b.stil({ f: STAHL, met: .8, tafel: -1, rau: .28 }); b.reif([[.62, 1.62], [.70, 1.54], [.80, 1.62], [.83, 1.86], [.64, 1.86]], 48); b.stil({ ...LACK, f: KOHLE }); b.reif([[.62, 1.8], [.64, 1.8], [.64, 2.5], [.62, 2.5]], 48);
      b.stil({ ...LACK, tafel: .6 }); b.dreh([[.83, 1.88], [.90, 2.4], [.92, 3.2], [.90, 4.6]], 48, true, false); b.stil({ ...LACK, f: PETROL, tafel: -1 }); b.reif([[.90, 2.7], [.945, 2.72], [.945, 3.05], [.90, 3.07]], 48); b.stil({ f: DUNKEL, met: .6, tafel: -1, rau: .4 }); b.reif([[.84, 4.6], [.92, 4.62], [.92, 4.74], [.84, 4.76]], 48);
      b.stil({ ...LACK, f: GRAU, met: .5, tafel: .4 }); b.dreh([[.86, 4.74], [.88, 5.2], [.80, 5.9], [.70, 6.3]], 48, true, false); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283; b.stil({ f: i % 3 ? '#4a5054' : GELB, met: .5, tafel: -1, rau: .45 }); b.bei(Math.cos(w) * .87, 5.3, Math.sin(w) * .87, 0, -w, .10, () => b.kasten(0, 0, 0, .05, .8, .16, .015)); }
      b.stil({ f: '#4a4643', met: .85, tafel: -1, rau: .36 }); b.dreh([[.56, 6.2], [.62, 6.5], [.74, 6.9], [.80, 7.2]], 48, true, false); b.reif([[.78, 7.14], [.85, 7.16], [.85, 7.26], [.76, 7.28]], 48); for (let i = 0; i < 4; i++) { const r = .60 + i * .055; b.stil({ f: i % 2 ? '#3a3634' : '#6d5a4c', met: .85, tafel: -1, rau: .34 }); b.reif([[r - .02, 6.42 + i * .18], [r + .04, 6.43 + i * .18], [r + .04, 6.47 + i * .18], [r, 6.49 + i * .18]], 48); }
      b.stil({ f: '#7a6a5e', met: .7, tafel: -1, rau: .42 }); b.dreh([[.77, 7.28], [.66, 6.8], [.5, 6.4], [.4, 6.2]], 48, true, false); b.stil({ f: '#8d8378', met: .8, tafel: -1, rau: .4 }); b.dreh([[.44, 6.2], [.26, 6.28], [.16, 6.6], [.02, 6.8]], 32); });
    if (fein) { b.stil({ f: '#9a5a36', met: .8, tafel: -1, rau: .35 }); b.leitung([[s * 1.75, 3.95, 1.4], [s * 2.0, 4.06, 2.2], [s * 2.2, 4.22, 3.2], [s * 2.2, 4.2, 4.5]], .035, 8); b.stil({ f: STAHL, met: .8, tafel: -1, rau: .3 }); b.leitung([[s * 1.6, 4.05, 1.4], [s * 1.86, 4.14, 2.2], [s * 2.0, 4.26, 3.2], [s * 2.0, 4.22, 4.4]], .045, 8); }
  }
  // Rückenkasten, Luken, Antennen, Ladeluke am Heck
  b.stil({ f: GRAU, met: .35, tafel: .5, rau: .5 }); b.kasten(0, 4.42, 1.2, .9, .26, 4.4, .09); b.stil({ f: DUNKEL, met: .6, tafel: -1, rau: .45 }); for (let i = 0; i < 9; i++) b.kasten(0, 4.56, -.6 + i * .22, .66, .04, .10, .012); b.stil({ f: GELB, tafel: -1, rau: .5 }); b.kasten(0, 4.56, 2.2, .62, .05, .7, .02);
  b.stil({ f: STAHL, met: .8, tafel: -1, rau: .3 }); b.rohr([.3, 4.5, 3.1], [.42, 5.5, 3.5], .022, 8, .008); b.rohr([-.3, 4.5, 3.1], [-.36, 5.2, 3.4], .018, 8, .008); b.bei(0, 4.42, -2.4, 0, 0, 0, () => { b.dreh([[.34, 0], [.34, .08], [.2, .22], [.02, .26]], 24); }); b.stil({ f: '#ff2a14', em: 14, tafel: -1 }); b.kasten(.42, 5.52, 3.5, .06, .07, .06); b.kasten(0, 1.24, .2, .1, .06, .1);
  b.stil({ f: '#4b5154', met: .4, tafel: .45, rau: .55 }); b.kasten(0, 2.7, 6.52, 2.1, 1.2, .08, .06); b.stil({ f: DUNKEL, met: .5, tafel: -1 }); for (const q of [-.7, 0, .7]) b.kasten(q, 2.7, 6.57, .08, 1.0, .05, .01); b.stil({ f: '#ff2a14', em: 6, tafel: -1 }); for (const s of [-1, 1]) b.kasten(s * 1.02, 3.42, 6.42, .34, .06, .1, .01);
  // Hubdüsen
  for (const [x, y, q] of HUB) { b.bei(x, y, q, 0, 0, 0, () => { b.stil({ f: GRAU, met: .6, tafel: -1, rau: .4 }); b.reif([[.34, -.12], [.50, -.06], [.52, .16], [.34, .16]], 36); b.stil({ f: '#4a4643', met: .85, tafel: -1, rau: .36 }); b.dreh([[.34, -.12], [.26, .1], [.02, .12]].reverse(), 36, true, false); b.stil({ f: '#1a1c1d', met: .4, tafel: -1 }); for (const a of [-.18, 0, .18]) b.kasten(a, -.06, 0, .02, .1, .6); }); }
  // Scheinwerfer im Bug
  for (const s of [-1, 1]) { b.stil({ f: DUNKEL, met: .5, tafel: -1 }); b.kasten(s * .74, 1.72, -7.35, .34, .2, .34, .05); b.stil({ f: '#fff2d8', em: offen ? 9 : 5, tafel: -1 }); b.kasten(s * .74, 1.72, -7.53, .26, .13, .02, .005); }
  // ----- Fahrwerk: drei Beine mit Federbein, Schere, Teller und Klappen
  if (beine) for (const [x, q, h] of [[0, -5.6, 1.45], [-1.75, 2.5, 1.5], [1.75, 2.5, 1.5]]) {
    b.stil({ f: '#c3c7c5', met: .4, tafel: -1, rau: .45 }); b.rohr([x, h + .2, q], [x, .62, q], .12, 14); b.stil({ f: '#d5d9d8', met: .95, tafel: -1, rau: .16 }); b.rohr([x, .66, q], [x, .16, q], .075, 14); b.stil({ f: STAHL, met: .8, tafel: -1, rau: .35 }); b.rohr([x, h, q + .8], [x, .72, q + .06], .05, 10); b.leitung([[x + .1, .8, q - .12], [x + .1, .52, q - .34], [x + .1, .26, q - .1]], .03, 8);
    b.bei(x, 0, q, 0, 0, 0, () => { b.stil({ f: DUNKEL, met: .5, tafel: -1, rau: .55 }); b.dreh([[.40, 0], [.44, .03], [.42, .09], [.2, .16], [.12, .26], [.02, .26]], 28); b.stil({ f: GELB, tafel: -1, rau: .5 }); b.reif([[.425, .03], [.45, .03], [.44, .08], [.42, .08]], 28); });
    b.stil({ ...LACK, f: '#40474a', tafel: -1 }); for (const s of [-1, 1]) b.bei(x + s * .44, 1.22, q + .3, 0, 0, s * .22, () => b.kasten(0, 0, 0, .045, .56, 1.3, .015)); b.stil({ f: '#0d0f10', tafel: -1, rau: .9 }); b.kasten(x, 1.33, q + .3, .74, .12, 1.3);
  }
  return b.netz(stoff);
}
