// Das Bergungsschiff Lumen von außen, 20 m lang, Bug zeigt nach -z, Ursprung in der Rumpfmitte.
// Hier entsteht das Schiff für Zwischenszenen, Hauptmenü und Hangar. Das Wrack auf Nyx IV kommt aus demselben Modell (werkzeug/raumstation/lumenwrack.py).
import * as T from '../three.min.js';
import { Bau, wuerfeln } from './bau.js';

/** Düsenmitten hinten, Vorderkante des Andockkragens, Positionslichter (links rot, rechts grün), Blinklicht am Mast, Scheinwerfer */
export const DUESEN = [[-2.5, .5, 9.7], [2.5, .5, 9.7]], KRAGEN = -10.2, POSITION = [[-3.86, 2.62, 7.5], [3.86, 2.62, 7.5]], BLINK = [.72, 3.24, 4.6], STRAHLER = [[-1.16, -.86, -8.32], [1.16, -.86, -8.32]];
const CREME = '#cfcbbf', HELL = '#dcd9cf', STEIN = '#9b9c95', GRAU = '#6f777a', DUNKEL = '#2a2f33', KOHLE = '#17191b', ORANGE = '#d2591b', STAHL = '#8c918f';

// Querschnitt des Rumpfs: halbe Breite, Unterkante, Oberkante, Fase unten und oben, Tiefe der Leitungsnut an der Flanke
function schnitt(z, b, u, o, fu, fo, g = 0) {
  const n0 = Math.max(-.2, u + fu + .02), n1 = Math.max(n0 + .1, .42), h = [[b - fu, u], [b, u + fu], [b, n0], [b - g, n0 + g * .5], [b - g, n1 - g * .5], [b, n1], [b, o - fo], [b - fo, o]];
  return [...h.map(([x, y]) => [-x, y, z]).reverse(), ...h.map(([x, y]) => [x, y, z])].reverse();
}
const RUMPF = [[7.3, 1.05, .06, 1.02, .2, .3], [7, 1.2, -.08, 1.2, .25, .4], [5.6, 1.6, -.6, 1.35, .42, .5], [4.1, 1.6, -1.15, 1.35, .5, .5], [3.9, 1.6, -1.15, 1.35, .5, .5, .22], [-3.35, 1.6, -1.15, 1.35, .5, .5, .22], [-3.5, 1.6, -1.15, 1.35, .5, .5],
  [-3.6, 1.6, -1.15, 1.35, .5, .5], [-3.72, 1.75, -1.35, 1.38, .6, .55], [-6.2, 1.75, -1.35, 1.38, .6, .55], [-7, 1.67, -1.28, 1.2, .6, .52], [-7.7, 1.5, -1.15, .95, .56, .46], [-8.3, 1.3, -1.03, .72, .5, .4], [-8.75, 1.1, -.92, .5, .42, .34]];
// Beschriftung: Name → Ausschnitt [x, y, b, h] auf der Tafel (1024 × 1024)
const FELD = { name: [0, 0, 1024, 250], kennung: [0, 256, 560, 200], hafen: [570, 256, 454, 200], streifen: [0, 470, 1024, 70], duese: [0, 550, 500, 150], rampe: [510, 550, 500, 150], notaus: [0, 710, 500, 150], last: [510, 710, 500, 150], zeichen: [0, 870, 150, 150], tank: [170, 870, 420, 150] };
let tafelBild = null;
function tafel() {
  if (tafelBild) return tafelBild;
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), z = wuerfeln(8), D = '#23272a', O = '#d2591b', R = '#b3261a';
  const text = (f, s, px, x, y, farbe = D, max) => { const [a, b, w] = FELD[f]; g.fillStyle = farbe; g.font = `700 ${px}px Saira, "Arial Narrow", sans-serif`; g.textBaseline = 'middle'; g.fillText(s, a + x, b + y, max || w - x - 8); };
  g.save(); g.font = '700 290px Saira, "Arial Narrow", sans-serif'; g.textBaseline = 'middle'; g.fillStyle = D; const w = g.measureText('LUMEN').width; g.scale(1000 / w, 1); g.fillText('LUMEN', 0, 138); g.restore();
  text('kennung', 'BS 47', 225, 6, 112, D); text('hafen', 'BERGUNGSSCHIFF', 74, 6, 52, D); text('hafen', 'HEIMATHAFEN TRITON', 58, 6, 124, D);
  g.save(); g.beginPath(); g.rect(...FELD.streifen); g.clip(); g.fillStyle = '#d9a11e'; g.fillRect(...FELD.streifen); g.fillStyle = '#1a1c1d'; for (let x = -70; x < 1100; x += 80) { g.beginPath(); g.moveTo(x, 540); g.lineTo(x + 40, 540); g.lineTo(x + 110, 470); g.lineTo(x + 70, 470); g.fill(); } g.restore();
  for (const [f, a, b, farbe] of [['duese', 'TRIEBWERK', '15 M ABSTAND', R], ['rampe', 'RAMPE', 'KLEMMGEFAHR', O], ['notaus', 'NOTAUSSTIEG', 'HEBEL ZIEHEN', R], ['last', 'KRAN 4000 KG', 'NICHT BETRETEN', O], ['tank', 'O₂ FLÜSSIG', 'KEIN FEUER', '#2b5f78']]) { const [x, y, q, h] = FELD[f]; g.fillStyle = farbe; g.fillRect(x, y, 16, h - 6); text(f, a, 74, 32, 44, farbe); text(f, b, 54, 32, 108, D); void q; }
  { const [x, y, b] = FELD.zeichen, m = x + b / 2, n = y + b / 2; g.fillStyle = O; g.beginPath(); g.arc(m, n, 70, 0, 7); g.fill(); g.fillStyle = '#efeadb'; g.beginPath(); g.moveTo(m - 8, n - 52); g.lineTo(m + 8, n - 52); g.lineTo(m + 46, n + 40); g.lineTo(m - 46, n + 40); g.fill(); g.fillStyle = D; g.fillRect(m - 36, n + 22, 72, 14); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${z(.2, .9)})`; g.fillRect(z(0, 1024), z(0, 1024), z(1, 9), z(1, 3)); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${z(.1, .4)})`; g.fillRect(z(0, 1024), z(0, 1024), z(20, 120), 1.5); }      // Abrieb
  tafelBild = new T.CanvasTexture(c); tafelBild.colorSpace = T.SRGBColorSpace; tafelBild.anisotropy = 8; return tafelBild;
}
// Aufkleber: Mitte, Drehung (YXZ), Breite; Höhe folgt aus dem Ausschnitt
function kleber(k, name, x, y, z, rx, ry, rz, breit) {
  const [a, b, w, h] = FELD[name], B = breit / 2, H = B * h / w, u0 = a / 1024, u1 = (a + w) / 1024, v1 = 1 - b / 1024, v0 = 1 - (b + h) / 1024;
  k.bei(x, y, z, rx, ry, rz, () => k.flaeche([[-B, -H, 0], [B, -H, 0], [B, H, 0], [-B, H, 0]], Array(4).fill([0, 0, 1]), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]));
}
// Fläche, die sicher in Richtung aus zeigt
const auf = (b, p, aus) => { const [a, c, d] = p, u = [0, 1, 2].map(i => c[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i]), n = (u[1] * v[2] - u[2] * v[1]) * aus[0] + (u[2] * v[0] - u[0] * v[2]) * aus[1] + (u[0] * v[1] - u[1] * v[0]) * aus[2]; b.flaeche(n < 0 ? [...p].reverse() : p); };
/** Gewölbte Panzerplatte um die y-Achse, von Winkel w0 bis w1, unten Radius r0, oben r1 */
function schale(b, r0, r1, w0, w1, y0, y1, d = .07, n = 7) {
  const f = .022, p = (w, y, tiefer) => { const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0) - tiefer; return [Math.cos(w) * r, y, Math.sin(w) * r]; }, q = f / r0, W = i => w0 + q + (w1 - w0 - 2 * q) * i / n;
  for (let i = 0; i < n; i++) {
    const a = W(i), c = W(i + 1), m = (a + c) / 2, aus = [Math.cos(m), 0, Math.sin(m)], na = [Math.cos(a), 0, Math.sin(a)], nc = [Math.cos(c), 0, Math.sin(c)], s = (a - w0) * r0, t = (c - w0) * r0;
    b.flaeche([p(a, y0 + f, 0), p(a, y1 - f, 0), p(c, y1 - f, 0), p(c, y0 + f, 0)], [na, na, nc, nc], [[y0, s], [y1, s], [y1, t], [y0, t]]);
    for (const [y, k, v] of [[y0, f, -1], [y1, -f, 1]]) { auf(b, [p(a, y + k, 0), p(c, y + k, 0), p(c, y, f), p(a, y, f)], [aus[0], v, aus[2]]); auf(b, [p(a, y, f), p(c, y, f), p(c, y, d), p(a, y, d)], [0, v, 0]); }
  }
  for (const [w, k, v] of [[w0, q, -1], [w1, -q, 1]]) { const s = [-Math.sin(w) * v, 0, Math.cos(w) * v], o = [Math.cos(w) + s[0], 0, Math.sin(w) + s[2]]; auf(b, [p(w + k, y0 + f, 0), p(w + k, y1 - f, 0), p(w, y1, f), p(w, y0, f)], o); auf(b, [p(w, y0, f), p(w, y1, f), p(w, y1, d), p(w, y0, d)], s); }
}
/** Dicke Platte aus einem flachen Vieleck (gegen den Uhrzeigersinn in x/y), Dicke entlang z */
function tafelstueck(b, p, d) { const n = p.length, o = p.map(([x, y]) => [x, y, d / 2]), u = p.map(([x, y]) => [x, y, -d / 2]); b.flaeche(o); b.flaeche([...u].reverse()); for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.flaeche([u[i], u[j], o[j], o[i]]); } }

function triebwerk(b, k, s, z, fein) {
  const [x, y] = DUESEN[1], PI = Math.PI;
  // Träger zum Rumpf mit Streben und Leitungen
  b.stil({ f: STEIN, met: .35, tafel: .5, rau: .5 }); b.kasten(s * 1.68, .42, 5.35, .8, .62, 2.3, .12); b.stil({ f: DUNKEL, met: .6, tafel: .4 }); b.kasten(s * 1.62, .42, 6.75, .7, .34, .5, .08); b.kasten(s * 1.62, .42, 4.05, .5, .4, .5, .08);
  b.stil({ f: GRAU, met: .8, tafel: .3, rau: .35 }); if (fein) for (const q of [4.5, 5.35, 6.2]) { b.rohr([s * 1.45, 1.12, q], [s * 1.95, .98, q + .1], .05, 8); b.rohr([s * 1.55, -.35, q], [s * 2.0, .02, q + .1], .05, 8); }
  b.bei(s * x, y, 0, 1.5708, 0, 0, () => {                  // ab hier: y zeigt nach hinten, Winkel -90° nach oben
    b.stil({ f: KOHLE, met: .6, tafel: .3, rau: .5 }); b.dreh([[.62, 3.7], [.8, 4.0], [.8, 8.0], [.62, 8.25]], 30);        // Kern, zwischen den Platten sichtbar
    b.stil({ f: STAHL, met: .8, tafel: .3, rau: .32 }); b.dreh([[.02, 3.12], [.2, 3.16], [.4, 3.32], [.56, 3.6], [.64, 3.78]], 30);      // Kappe vorn
    b.stil({ f: DUNKEL, met: .7, tafel: -1, rau: .4 }); b.reif([[.66, 3.66], [.88, 3.72], [.93, 3.86], [.88, 3.98], [.7, 4.02]], 48);
    if (fein) for (let i = 0; i < 8; i++) { const w = i / 8 * 2 * PI + .2; b.stil({ f: i % 4 ? GRAU : ORANGE, met: .7, tafel: -1, rau: .4 }); b.leitung([[Math.cos(w) * .3, 3.26, Math.sin(w) * .3], [Math.cos(w) * .56, 3.36, Math.sin(w) * .56], [Math.cos(w) * .74, 3.7, Math.sin(w) * .74]], .032, 6); }
    // Panzerung: vier Felder rundum, drei Ringe, mit Luft dazwischen
    const E = [[4.06, 4.86, .91, .97], [4.9, 6.62, .97, .97], [6.66, 7.72, .97, .88]];
    for (let q = 0; q < 6; q++) for (let r = 0; r < 3; r++) { const [y0, y1, r0, r1] = E[r], w0 = -PI / 2 - .5 + q * PI / 3 + .025, w1 = w0 + PI / 3 - .05; if (r === 1 && (q === 2 || q === 5) && fein) { b.stil({ f: DUNKEL, met: .75, tafel: -1, rau: .38 }); for (let i = 0; i < 14; i++) schale(b, .95, .95, w0 + .02, w1 - .02, y0 + .04 + i * .12, y0 + .1 + i * .12, .12, 5); continue; }
      b.stil({ f: r === 0 ? ORANGE : r === 2 ? [CREME, STEIN, CREME][q % 3] : [CREME, HELL, CREME][q % 3], tafel: r === 1 ? .6 : -1, met: .14, rau: r ? .46 : .5, weg: r === 2 ? .16 : 0, u: q * 3.1 }); schale(b, r0, r1, w0, w1, y0, y1, .1); }
    // Schwenkring und Stellzylinder
    b.s.u = 0; b.stil({ f: STAHL, met: .85, tafel: -1, rau: .3 }); b.reif([[.6, 7.9], [.84, 7.94], [.84, 8.12], [.6, 8.16]], 48);
    for (let i = 0; i < 8; i++) { const w = i / 8 * 2 * PI + .39, c = Math.cos(w), t = Math.sin(w); b.stil({ f: GRAU, met: .7, tafel: -1, rau: .4 }); b.rohr([c * .8, 7.86, t * .8], [c * .76, 8.3, t * .76], .05, 8); b.stil({ f: '#c9cdcc', met: .95, tafel: -1, rau: .18 }); b.rohr([c * .76, 8.3, t * .76], [c * .72, 8.62, t * .72], .026, 8); }
    // Glocke: außen Kühlrippen, innen dünne Wand mit Rußrand, Einspritzkopf und Nadel
    b.stil({ f: '#4a4643', met: .85, tafel: -1, rau: .36 }); b.dreh([[.5, 8.1], [.44, 8.3], [.5, 8.5], [.66, 8.85], [.8, 9.25], [.88, 9.62]], 48, true, false);
    b.stil({ f: '#5b5551', met: .8, tafel: -1, rau: .4 }); b.reif([[.87, 9.58], [.93, 9.6], [.93, 9.7], [.85, 9.72]], 48);
    for (let i = 0; i < 6; i++) { const q = 8.62 + i * .155, r = [.55, .625, .695, .755, .81, .85][i]; b.stil({ f: i % 2 ? '#3a3634' : '#6d5a4c', met: .85, tafel: -1, rau: .34 }); b.reif([[r - .02, q], [r + .045, q + .015], [r + .045, q + .05], [r, q + .07]], 48); }
    b.stil({ f: '#7a6a5e', met: .7, tafel: -1, rau: .42, weg: .12 }); b.dreh([[.85, 9.72], [.76, 9.25], [.62, 8.85], [.47, 8.52], [.42, 8.42]], 48, true, false);
    b.stil({ f: '#8d8378', met: .8, tafel: -1, rau: .4 }); b.dreh([[.44, 8.42], [.3, 8.44], [.24, 8.5], [.16, 8.78], [.02, 8.98]], 32); if (fein) for (let i = 0; i < 20; i++) { const w = i / 20 * 2 * PI; b.bei(Math.cos(w) * .35, 8.46, Math.sin(w) * .35, 0, -w, .5, () => b.kasten(0, 0, 0, .16, .05, .03)); }
    if (fein) for (let i = 0; i < 12; i++) { const w = i / 12 * 2 * PI; b.stil({ f: '#7a6a5c', met: .8, tafel: -1, rau: .35 }); b.leitung([[Math.cos(w) * .52, 8.18, Math.sin(w) * .52], [Math.cos(w) * .56, 8.5, Math.sin(w) * .56], [Math.cos(w) * .73, 8.88, Math.sin(w) * .73]], .018, 5); }
  });
  // Kühlfinne: schräg nach außen, gepfeilt
  b.bei(s * 3.0, 1.2, 0, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, () => b.bei(0, 0, 0, s * 0 + .52, 0, 0, () => {   // lokales x läuft entlang des Schiffs, y nach oben außen
    const v = s > 0 ? -1 : 1, P = [[4.75, -.25], [7.55, -.25], [8.05, 1.62], [6.75, 1.62]].map(([a, h]) => [a * v, h]), p = v > 0 ? P : [...P].reverse();
    b.stil({ f: DUNKEL, met: .55, tafel: .45, rau: .5 }); tafelstueck(b, p, .07);
    const kante = h => 4.75 + (h + .25) / 1.87 * 2, ende = h => 7.55 + (h + .25) / 1.87 * .5; b.stil({ f: '#3b4246', met: .8, tafel: -1, rau: .3 }); for (let i = 0; i < (fein ? 13 : 5); i++) { const h = .0 + i * (fein ? .115 : .29); for (const e of [-1, 1]) b.kasten((kante(h) + ende(h)) / 2 * v, h, e * .05, ende(h) - kante(h) - .22, .035, .05, .008); }
    b.stil({ f: CREME, met: .15, tafel: -1, rau: .5 }); b.balken([4.78 * v, -.22, 0], [6.76 * v, 1.62, 0], .16, .13); b.stil({ f: ORANGE, met: .15, tafel: -1, rau: .5 }); b.kasten(7.42 * v, 1.66, 0, 1.5, .16, .15, .04); b.stil({ f: GRAU, met: .7, tafel: -1, rau: .4 }); b.balken([7.55 * v, -.25, 0], [8.05 * v, 1.6, 0], .06, .1); b.stil({ f: STEIN, met: .35, tafel: -1 }); b.kasten(6.1 * v, -.12, 0, 2.5, .26, .24, .06);
  }));
  b.stil({ f: s < 0 ? '#ff2413' : '#1cff5e', em: 9, tafel: -1 }); b.kasten(...POSITION[s < 0 ? 0 : 1], .1, .1, .3, .02);
  kleber(k, 'duese', s * 3.483, .5, 6.95, 0, s * 1.5708, 0, .6);
}

function kanzel(b, fein) {
  // Eckpunkte rechts: Fuß vorn, Fuß Mitte, Fuß hinten, Dach vorn, Dach hinten
  const F = [.8, 1.12, -7.12], M = [1.2, 1.36, -5.95], H = [1.24, 1.38, -4.5], V = [.68, 2.02, -5.75], D = [.8, 2.06, -4.75], sp = ([x, y, z]) => [-x, y, z];
  const glas = [[sp(F), F, V, sp(V)]]; for (const s of [1, -1]) { const q = p => s > 0 ? p : sp(p); glas.push(s > 0 ? [q(F), q(M), q(V)] : [q(M), q(F), q(V)], s > 0 ? [q(M), q(H), q(D), q(V)] : [q(H), q(M), q(V), q(D)]); }
  // Rahmen
  b.stil({ f: '#33393c', met: .55, tafel: -1, rau: .42 }); const R = (p, q, d = .1, t = .09) => { b.balken(p, q, d, t); if (p[0] || q[0]) b.balken(sp(p), sp(q), d, t); };
  R(F, V); R(M, V); R(F, M); R(M, H); R(H, D); R(V, D); b.balken(sp(F), F, .1, .12); b.balken(sp(V), V, .12, .12); for (const x of [-.24, .24]) b.balken([x * 1.15, F[1], F[2]], [x, V[1], V[2]], .06, .07); R([1.22, 1.37, -5.25], [.745, 2.04, -5.25], .07, .07);
  b.stil({ f: GRAU, met: .8, tafel: -1, rau: .35 }); for (const p of [F, V, M, D, H]) for (const s of [-1, 1]) b.kasten(s * p[0], p[1], p[2], .15, .13, .15, .035);
  // Dach mit zwei Luken, Rückwand
  b.stil({ f: CREME, met: .14, tafel: .5, rau: .46 }); b.flaeche([sp(V), V, D, sp(D)]); b.kasten(0, 2.08, -5.22, 1.3, .07, .85, .03); b.huelle([[[-1.1, 1.3, -3.75], [-.7, 1.72, -3.75], [.7, 1.72, -3.75], [1.1, 1.3, -3.75]], [[-1.3, 1.3, -4.5], [-.84, 2.1, -4.72], [.84, 2.1, -4.72], [1.3, 1.3, -4.5]]], { vorn: true, hinten: true });
  b.stil({ f: ORANGE, met: .15, tafel: -1, rau: .5 }); b.kasten(0, 2.12, -4.82, 1.44, .04, .12, .01);
  // Innen: Boden, Pult mit Anzeigen, zwei Sitze
  b.stil({ f: '#15181a', met: .2, tafel: -1, rau: .8 }); b.kasten(0, 1.4, -5.6, 2.1, .06, 2.0, .01); b.stil({ f: '#22282b', met: .3, tafel: -1, rau: .6 }); b.bei(0, 1.42, -6.45, -.35, 0, 0, () => { b.kasten(0, 0, 0, 1.5, .16, .5, .04);
    const z = wuerfeln(12); for (let i = 0; i < 16; i++) { const p = z(); b.stil({ f: p < .5 ? '#ffb05a' : p < .85 ? '#7fd8ff' : '#ff4a1c', em: z(.8, 2.6), tafel: -1 }); b.kasten(-.66 + i * .088, .085, z(-.18, .18), .06, .012, z(.03, .1)); } });
  for (const s of [-1, 1]) { b.stil({ f: '#2f3335', met: .1, tafel: -1, rau: .8 }); b.bei(s * .42, 1.62, -5.35, .14, 0, 0, () => { b.kasten(0, 0, 0, .44, .5, .12, .05); b.kasten(0, .3, .0, .26, .16, .1, .04); }); b.stil({ f: ORANGE, tafel: -1, rau: .7 }); if (fein) for (const e of [-.1, .1]) b.kasten(s * .42 + e, 1.68, -5.42, .05, .36, .02); }
  b.stil({ f: '#ffc98a', em: 1.6, tafel: -1 }); for (const s of [-1, 1]) b.kasten(s * .5, 1.99, -5.1, .06, .03, .5);
  return glas;
}

/** Die Lumen. stoff: Hüllenstoff, macheStoff: baut die Hülle mit Bild (Beschriftung), licht: gemeinsame Lichtwerte.
 *  offen: Heckrampe offen (im Hangar steht sie auf dem Boden). grob: ohne Kleinteile, für das Wrack */
export function rumpf(stoff, macheStoff, licht, { offen = false, grob = false } = {}) {
  const b = new Bau(), k = new Bau(), z = wuerfeln(91), fein = !grob; b.sparsam = grob; k.stil({ f: '#ffffff', met: 0, rau: .6, tafel: 0 });
  const LACK = { f: CREME, tafel: .62, met: .12, rau: .46 }, HITZE = { f: '#3a3e40', tafel: .42, met: .1, rau: .72 }, NUT = { f: KOHLE, tafel: .3, met: .5, rau: .6 };
  // ----- Rumpf. Flächen je Ring: 0 Dach rechts … 14 Boden (siehe schnitt)
  b.huelle(RUMPF.map(r => schnitt(...r)), { wahl: (r, i) => { const zz = (RUMPF[r][0] + RUMPF[r + 1][0]) / 2; const unten = i === 7 || i === 6 || i === 8, nut = [1, 2, 3, 11, 12, 13].includes(i); if (i === 7 && zz > 4.1 && zz < 7) return false; if (nut && zz < 3.95 && zz > -3.5) return NUT; if (Math.abs(zz + 3.66) < .07) return { f: ORANGE, tafel: -1, met: .15, rau: .5 }; return unten ? HITZE : LACK; } });
  // Laderaum hinter der Heckrampe
  const bucht = [[-.8, -1.16], [.8, -1.16], [.8, .5], [.55, .8], [-.55, .8], [-.8, .5]].reverse(), ab = 1.9;
  b.stil({ f: '#7d827f', tafel: .5, met: .3, rau: .55 }); b.huelle([bucht.map(([x, y]) => [x, y, ab]), bucht.map(([x, y]) => [x, y, 4.1]), bucht.map(([x, y]) => [x, y < 0 ? -.04 : y, 6.98])], { vorn: false, hinten: false, wahl: (r, i) => !(r === 1 && i === 4) && null }); b.flaeche([[-.8, -1.16, ab], [.8, -1.16, ab], [.8, .5, ab], [.55, .8, ab], [-.55, .8, ab], [-.8, .5, ab]]);
  b.stil({ f: ORANGE, tafel: -1, rau: .5 }); b.kasten(0, -.2, ab + .05, .96, 1.8, .06, .02); b.stil({ f: DUNKEL, tafel: -1, met: .5 }); b.kasten(0, -.2, ab + .1, .8, 1.64, .06, .02); b.stil({ f: '#ffd9a0', em: 2.4, tafel: -1 }); b.kasten(0, .32, ab + .14, .34, .2, .02);
  for (const s of [-1, 1]) { b.stil({ f: '#fff0cf', em: offen ? 5 : .3, tafel: -1 }); b.kasten(s * .62, .69, 4.2, .07, .05, 3.6); b.stil({ f: DUNKEL, tafel: -1, met: .6 }); if (fein) for (let i = 0; i < 6; i++) b.kasten(s * .77, -.3, 2.4 + i * .62, .07, 1.6, .1, .02); b.stil({ f: '#d9a11e', tafel: -1, rau: .6 }); b.kasten(s * .765, -.62, 3.4, .05, .06, 2.8, .01); }
  // Rahmen der Rampe und, wenn sie zu ist, das Blatt
  const steig = Math.atan2(1.1, 2.9), auf0 = [0, -1.18, 4.1], schraeg = (tun) => b.bei(...auf0, -steig, 0, 0, tun);
  schraeg(() => { b.stil({ f: DUNKEL, met: .6, tafel: -1, rau: .5 }); for (const s of [-1, 1]) b.kasten(s * .9, -.02, 1.5, .2, .14, 3.1, .03); b.kasten(0, -.02, 3.03, 1.9, .14, .16, .03);
    if (!offen) { b.stil({ f: '#4b5154', met: .4, tafel: .45, rau: .55 }); b.kasten(0, .0, 1.5, 1.58, .1, 2.94, .02); b.stil({ f: GRAU, met: .6, tafel: -1 }); for (let i = 0; i < 7; i++) b.kasten(0, -.07, .3 + i * .4, 1.4, .05, .07, .01); } });
  if (!offen) k.bei(...auf0, -steig, 0, 0, () => kleber(k, 'streifen', 0, -.098, 2.9, 1.5708, 0, 0, 1.5));
  // Heckschott über der Rampe
  b.stil({ f: STEIN, met: .4, tafel: -1, rau: .5 }); b.kasten(0, .56, 7.32, 1.5, .62, .1, .04); b.stil({ f: DUNKEL, met: .6, tafel: -1 }); for (let i = 0; i < 5; i++) b.kasten(0, .36 + i * .1, 7.38, 1.3, .045, .06, .01); b.stil({ f: '#ff2a14', em: 5, tafel: -1 }); for (const s of [-1, 1]) b.kasten(s * .86, .5, 7.36, .1, .34, .05, .01);
  // ----- Deckplatten auf Dach, Dachschräge und Flanke, jede ein eigenes Blech
  const platte = (x, y, zz, rz, br, l, d = .055, st = LACK) => b.bei(x, y, zz, 0, 0, rz, () => { b.stil({ ...st, tafel: -1, u: 0 }); b.kasten(0, 0, 0, br, d, l, .018); if (fein) { b.stil({ f: '#7c7d78', met: .7, tafel: -1, rau: .4 }); for (const a of [-1, 1]) for (const c of [-1, 1]) b.kasten(a * (br / 2 - .06), d / 2 + .003, c * (l / 2 - .06), .03, .012, .03); } });
  const ton = () => { const p = z(); return p < .62 ? LACK : p < .8 ? { ...LACK, f: HELL } : p < .92 ? { ...LACK, f: STEIN, met: .3 } : { ...LACK, f: '#b7b2a4' }; };
  for (const s of [-1, 1]) {
    for (let q = -3.3; q < 5.2;) { const l = Math.min(z(.8, 1.7), 5.35 - q); platte(s * 1.37, 1.12, q + l / 2, -s * .7854, .6, l - .03, .055, l > 1.5 ? LACK : ton()); q += l; }
    for (let q = -3.3; q < 5.2;) { const l = Math.min(z(.7, 1.5), 5.35 - q); b.stil({ ...ton(), tafel: -1 }); b.kasten(s * 1.62, .65, q + l / 2, .06, .38, l - .03, .018); q += l; }
    for (let q = -3.3; q < 3.6;) { const l = z(.8, 1.4); b.stil({ ...(z() < .25 ? { ...LACK, f: ORANGE } : ton()), tafel: -1 }); b.kasten(s * 1.62, -.42, q + l / 2, .06, .38, l - .03, .018); q += l; }
    // Bug: Platten seitlich und unten
    for (const [zz, l, y, h] of [[-4.35, 1.1, .78, .3], [-5.6, 1.2, .78, .3], [-4.35, 1.1, -.42, .5], [-5.6, 1.2, -.42, .5]]) { b.stil({ ...LACK, f: zz < -5 ? CREME : HELL, tafel: -1 }); b.kasten(s * 1.765, y, zz, .05, h, l - .03, .016); }
    // ----- Leitungsnut
    b.stil({ f: '#7d8a8e', met: .8, tafel: -1, rau: .32 }); b.rohr([s * 1.46, .28, -3.3], [s * 1.46, .28, 3.9], .05, 10); b.stil({ f: '#9a5a36', met: .8, tafel: -1, rau: .35 }); b.rohr([s * 1.45, .15, -3.3], [s * 1.45, .15, 3.9], .035, 8); b.stil({ f: '#c9cdcc', met: .9, tafel: -1, rau: .25 }); b.rohr([s * 1.46, -.02, -3.3], [s * 1.46, -.02, 3.9], .065, 10);
    if (fein) for (let i = 0; i < 9; i++) { const q = -3.0 + i * .84; b.stil({ f: DUNKEL, met: .7, tafel: -1, rau: .5 }); b.kasten(s * 1.49, .12, q, .16, .56, .08, .02); if (i % 3 === 1) { b.stil({ f: ORANGE, tafel: -1, rau: .5 }); b.kasten(s * 1.52, .1, q + .3, .14, .24, .26, .03); b.stil({ f: STAHL, met: .8, tafel: -1 }); b.bei(s * 1.6, .1, q + .3, 0, 0, -s * 1.5708, () => b.dreh([[.07, -.03], [.07, .03], [.03, .05], [.001, .05]], 14)); } }
    // ----- Tanks in ihrem Gestell
    for (const q of [-1.95, 1.35]) {
      b.stil({ f: '#b9bcb8', met: .35, tafel: .5, rau: .36, u: q }); b.bei(s * 2.04, -.36, q, 1.5708, 0, 0, () => { b.dreh([[.05, -1.45], [.28, -1.41], [.45, -1.3], [.57, -1.12], [.62, -.92], [.62, .92], [.57, 1.12], [.45, 1.3], [.28, 1.41], [.05, 1.45]], 32); b.stil({ f: DUNKEL, met: .7, tafel: -1, rau: .45 }); for (const e of [-.72, .72]) b.reif([[.6, e - .07], [.66, e - .07], [.66, e + .07], [.6, e + .07]], 40); b.stil({ f: '#2b5f78', met: .2, tafel: -1, rau: .5 }); b.reif([[.6, -.06], [.626, -.06], [.626, .06], [.6, .06]], 40); });
      b.stil({ f: STAHL, met: .85, tafel: -1, rau: .3 }); b.leitung([[s * 2.04, -.36, q - 1.42], [s * 2.04, -.2, q - 1.56], [s * 1.62, -.02, q - 1.56]], .045, 8); kleber(k, 'tank', s * 2.672, -.34, q + .32, 0, s * 1.5708, 0, .5);
    }
    b.stil({ f: STEIN, met: .55, tafel: -1, rau: .42 }); for (const [x, y] of [[2.44, .2], [2.44, -.96]]) b.balken([s * x, y, -3.35], [s * x, y, 2.85], .09, .09);
    for (const q of [-3.35, -.3, 2.85]) { b.stil({ f: STEIN, met: .55, tafel: -1, rau: .42 }); b.balken([s * 2.44, .24, q], [s * 2.44, -1.0, q], .1, .12); b.balken([s * 1.55, .5, q], [s * 2.46, .2, q], .09, .12); b.balken([s * 1.4, -.9, q], [s * 2.46, -.96, q], .09, .12); b.stil({ f: GRAU, met: .8, tafel: -1 }); if (fein) for (const y of [.2, -.96]) b.kasten(s * 2.5, y, q, .06, .16, .2, .02); }
    // Greifpunkte für Halteklammern: Mitte und Bug
    for (const [q, x0] of [[-.35, 2.4], [-5.2, 1.7]]) { b.stil({ f: DUNKEL, met: .65, tafel: -1, rau: .45 }); b.balken([s * (x0 - .1), -.58, q], [s * 2.6, -.58, q], .24, .42); b.stil({ f: ORANGE, met: .2, tafel: -1, rau: .5 }); b.kasten(s * 2.62, -.58, q, .1, .36, .6, .03); }
    // ----- Bug: Lagedüsen, Scheinwerfer, Handläufe
    for (const [q, x] of [[-6.6, 1.72], [5.1, 1.6]]) { b.stil({ f: STEIN, met: .5, tafel: -1, rau: .45 }); b.kasten(s * x, .82, q, .34, .4, .66, .07); for (const [dy, dz, rx, rz] of [[.17, 0, 0, 0], [-.17, 0, Math.PI, 0], [0, -.33, -1.5708, 0], [0, .33, 1.5708, 0], [0, 0, 0, -s * 1.5708]]) b.bei(s * (x + (rz ? .15 : .06)), .82 + dy, q + dz, rx, 0, rz, () => { b.stil({ f: '#57504a', met: .85, tafel: -1, rau: .3 }); b.dreh([[.035, 0], [.045, .03], [.075, .12], [.068, .12], [.03, .04], [.001, .035]], 14); }); }
    { const [x, y, q] = STRAHLER[s < 0 ? 0 : 1]; b.stil({ f: DUNKEL, met: .6, tafel: -1, rau: .4 }); b.bei(x, y, q, -1.5708, 0, 0, () => { b.dreh([[.1, -.62], [.2, -.45], [.21, 0], [.17, .02], [.15, -.05]], 28, false); b.stil({ f: '#fff0cf', em: 7, tafel: -1 }); b.dreh([[.16, -.05], [.001, -.03]], 28); }); b.stil({ f: GRAU, met: .7, tafel: -1 }); b.kasten(x - s * .1, y + .1, q + .34, .3, .22, .44, .05); }
    if (fein) { b.stil({ f: '#d9a11e', met: .2, tafel: -1, rau: .5 }); for (const [z0, z1, y, x] of [[-3.9, -2.7, 1.44, 1.05], [.4, 2.2, 1.44, 1.05]]) { b.leitung([[s * x, y - .08, z0], [s * x, y + .1, z0], [s * x, y + .1, z1], [s * x, y - .08, z1]], .02, 6); b.rohr([s * x, y - .08, (z0 + z1) / 2], [s * x, y + .1, (z0 + z1) / 2], .018, 6); } }
    // Kufen und Fahrwerksklappen am Bauch
    b.stil({ f: DUNKEL, met: .5, tafel: -1, rau: .55 }); b.kasten(s * .62, -1.19, .1, .16, .1, 6.9, .03); b.stil({ f: '#4b5154', met: .4, tafel: -1, rau: .55 }); b.kasten(s * .72, -1.365, -5.1, .62, .05, 1.5, .02);
    triebwerk(b, k, s, z, fein);
    kleber(k, 'name', s * 1.392, 1.142, s > 0 ? 1.0 : .7, -.7854, s * 1.5708, 0, 2.05); kleber(k, 'hafen', s * 1.655, .65, 3.6, 0, s * 1.5708, 0, .74); kleber(k, 'zeichen', s * 1.793, .78, -4.35, 0, s * 1.5708, 0, .27);
  }
  // Nase: dunkler Blendschutz vor der Scheibe, darauf Sensorleiste, seitlich ein oranger Winkel
  { const o = q => { const r = RUMPF.findIndex(e => e[0] <= q), A = RUMPF[r - 1], B = RUMPF[r], t = (A[0] - q) / (A[0] - B[0]); return A.map((v, i) => v + (B[i] - v) * t); }, dach = [-7.2, -7.7, -8.3, -8.68].map(o);
    b.stil({ f: '#202325', tafel: -1, met: .1, rau: .8 }); for (let i = 0; i + 1 < dach.length; i++) { const [a, c] = [dach[i], dach[i + 1]], x = r => (r[1] - r[5]) * .86; auf(b, [[-x(a), a[3] + .012, a[0]], [x(a), a[3] + .012, a[0]], [x(c), c[3] + .012, c[0]], [-x(c), c[3] + .012, c[0]]], [0, 1, 0]); }
    for (const s of [-1, 1]) { b.stil({ f: ORANGE, tafel: -1, met: .15, rau: .5 }); const P = (q, h) => { const e = o(q); return [s * (e[1] + .012), h, q]; }; for (const q of [-7.76, -8.06]) auf(b, [P(q + .04, -.46), P(q - .13, -.46), P(q - .25, .32), P(q - .08, .32)], [s, 0, -.3]); }
    b.stil({ f: DUNKEL, tafel: -1, met: .6, rau: .4 }); b.bei(0, .72, -8.02, .36, 0, 0, () => { b.kasten(0, .06, 0, .9, .1, .2, .03); b.stil({ f: '#0d1114', met: .3, tafel: -1, rau: .08 }); for (const x of [-.3, 0, .3]) b.kasten(x, .065, -.1, .2, .06, .03, .01); }); if (fein) for (const x of [-.55, .55]) { b.stil({ f: STAHL, met: .85, tafel: -1, rau: .3 }); b.rohr([x, .62, -8.2], [x * 1.05, .74, -9.0], .016, 6, .008); } }
  // Steuerbord: Bullaugen im Bug, Kennung (backbord liegt dort Kühlkreis 2)
  for (const q of [-4.35, -5.5]) { b.bei(1.75, .24, q, 0, 0, -1.5708, () => { b.stil({ f: STAHL, met: .8, tafel: -1, rau: .35 }); b.reif([[.17, 0], [.25, 0], [.24, .07], [.18, .07]], 32); b.stil({ f: '#ffcf96', em: 1.1, tafel: -1 }); b.dreh([[.18, .02], [.001, .02]], 28); }); } kleber(k, 'kennung', 1.795, -.4, -4.35, 0, 1.5708, 0, .8);
  // ----- Dach: Technikrücken rechts, Kran links
  b.stil({ f: STEIN, met: .35, tafel: .4, rau: .5 }); b.huelle([[3.9, .3, 1.48], [3.6, .42, 1.74], [-2.4, .42, 1.74], [-3.2, .3, 1.46]].map(([q, w, h]) => [[.55 - w, 1.3], [.55 - w + .1, h], [.55 + w - .1, h], [.55 + w, 1.3]].map(([x, y]) => [x, y, q])));
  for (let i = 0; i < 5; i++) { const q = -1.9 + i * 1.12; b.stil({ f: i % 2 ? DUNKEL : CREME, met: i % 2 ? .6 : .15, tafel: -1, rau: .5 }); b.kasten(.55, 1.76, q, .6, .07, .9, .025); if (i % 2 && fein) { b.stil({ f: GRAU, met: .8, tafel: -1, rau: .35 }); for (let j = 0; j < 7; j++) b.kasten(.55, 1.81, q - .33 + j * .11, .5, .04, .035, .006); } }
  b.stil({ f: ORANGE, tafel: -1, rau: .5 }); b.reif([[.24, 1.8], [.3, 1.8], [.29, 1.85], [.25, 1.85]].map(([r, y]) => [r, y]), 32); kleber(k, 'notaus', .55, 1.8, .34, -1.5708, 0, 0, .44);
  // Mast mit Schüssel
  b.stil({ f: GRAU, met: .8, tafel: -1, rau: .35 }); b.rohr([BLINK[0], 1.5, 4.3], [BLINK[0], BLINK[1] - .04, BLINK[2]], .05, 10, .022); b.rohr([.98, 1.3, 4.3], [.98, 2.6, 4.45], .035, 8, .012); b.rohr([.4, 1.3, 4.5], [.4, 2.25, 4.6], .03, 8, .012); b.balken([.72, 2.5, 4.45], [.72, 2.5, 4.45 + .001], .3, .03); for (const y of [2.3, 2.6, 2.9]) b.kasten(BLINK[0], y, 4.3 + (y - 1.5) * .17, .34, .025, .025);
  b.kasten(.72, 1.42, 4.35, .8, .2, .7, .05); b.stil({ f: '#ff2a14', em: 22, tafel: -1, weg: .3 }); b.kasten(...BLINK, .09, .09, .09);
  b.bei(.1, 1.86, 5.0, .9, .5, 0, () => { b.stil({ f: HELL, met: .1, tafel: -1, rau: .5 }); b.dreh([[.02, -.02], [.2, .02], [.36, .11], [.44, .2], [.36, .13], [.2, .045], [.001, 0]], 36); b.stil({ f: DUNKEL, met: .6, tafel: -1 }); b.rohr([0, 0, 0], [0, .3, 0], .015, 6); b.kasten(0, .3, 0, .05, .05, .05, .01); }); b.stil({ f: GRAU, met: .7, tafel: -1 }); b.rohr([.1, 1.3, 5.0], [.1, 1.84, 5.0], .06, 10); b.kasten(.1, 1.38, 5, .36, .14, .36, .04);
  // Bergungskran, angelegt: Drehkranz, zwei Ausleger aus Doppelblechen, Zylinder, Greifer
  const kx = -.52, gelenk = (y, q, r = .16) => b.bei(kx, y, q, 0, 0, 1.5708, () => { b.stil({ f: DUNKEL, met: .75, tafel: -1, rau: .35 }); b.dreh([[.001, -.27], [r, -.27], [r, .27], [.001, .27]], 22, false); b.stil({ f: STAHL, met: .9, tafel: -1, rau: .25 }); b.dreh([[.001, -.29], [r * .45, -.29], [r * .45, .29], [.001, .29]], 14, false); });
  b.stil({ f: DUNKEL, met: .7, tafel: -1, rau: .4 }); b.bei(kx, 1.36, 3.3, 0, 0, 0, () => { b.dreh([[.52, 0], [.52, .1], [.44, .14], [.44, .24], [.001, .24]], 40, false); if (fein) for (let i = 0; i < 16; i++) { const w = i / 16 * 6.283; b.kasten(Math.cos(w) * .48, .13, Math.sin(w) * .48, .05, .04, .05); } }); b.stil({ f: ORANGE, met: .15, tafel: -1, rau: .5 }); b.kasten(kx, 1.8, 3.32, .5, .44, .62, .08); b.stil({ f: '#0d1114', met: .2, tafel: -1, rau: .12 }); b.kasten(kx, 1.9, 2.98, .36, .16, .06, .02);
  const arm = (p, q, h0, h1) => { b.stil({ f: ORANGE, met: .15, tafel: -1, rau: .5 }); for (const e of [-.15, .15]) { const n = 4, P = i => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]; const m = [[p[0], p[1] - h0], [q[0], q[1] - h1], [q[0], q[1] + h1], P(2).map((v, i) => v + (i ? h0 * 1.15 : 0)), [p[0], p[1] + h0]]; b.bei(kx + e, 0, 0, 0, -1.5708, 0, () => tafelstueck(b, m.reverse(), .05)); } b.stil({ f: DUNKEL, met: .6, tafel: -1 }); for (let i = 1; i < 6; i++) { const t = i / 6; b.kasten(kx, p[1] + (q[1] - p[1]) * t, p[0] + (q[0] - p[0]) * t, .28, .1, .08, .02); } };
  arm([3.3, 2.0], [.15, 2.36], .15, .12); arm([.15, 2.36], [-2.55, 1.72], .12, .08); gelenk(2.0, 3.3, .2); gelenk(2.36, .15, .17); gelenk(1.72, -2.55, .12);
  b.stil({ f: GRAU, met: .7, tafel: -1, rau: .4 }); b.rohr([kx, 1.62, 2.9], [kx, 1.92, 1.9], .075, 12); b.rohr([kx, 2.62, .5], [kx, 2.5, -.5], .06, 12); b.stil({ f: '#d5d8d6', met: .95, tafel: -1, rau: .15 }); b.rohr([kx, 1.92, 1.9], [kx, 2.1, 1.3], .04, 10); b.rohr([kx, 2.5, -.5], [kx, 2.12, -1.1], .032, 10);
  b.stil({ f: DUNKEL, met: .7, tafel: -1, rau: .4 }); b.kasten(kx, 1.62, -2.72, .24, .2, .24, .05); for (const w of [0, 2.094, 4.189]) b.bei(kx, 1.58, -2.72, 0, w, 0, () => { b.balken([0, 0, .08], [0, -.06, .3], .07, .06); b.balken([0, -.06, .3], [0, -.2, .26], .06, .05); }); b.stil({ f: KOHLE, met: .2, tafel: -1, rau: .7 }); b.leitung([[kx + .2, 2.02, 3.1], [kx + .22, 2.45, 1.6], [kx + .22, 2.55, .2], [kx + .2, 2.2, -1.2], [kx + .16, 1.84, -2.4]], .02, 6);
  // Auflage und Seilwinde
  b.stil({ f: STEIN, met: .5, tafel: -1 }); b.kasten(kx, 1.44, -2.72, .5, .14, .4, .03); b.kasten(kx, 1.42, 4.55, .8, .1, .62, .03); for (const e of [-.34, .34]) b.kasten(kx + e, 1.6, 4.55, .06, .4, .5, .03); b.bei(kx, 1.64, 4.55, 0, 0, 1.5708, () => { b.stil({ f: '#55504a', met: .7, tafel: -1, rau: .45 }); b.dreh([[.13, -.3], [.13, .3]], 24, false); for (let i = 0; i < (fein ? 11 : 3); i++) b.reif([[.12, -.27 + i * .05], [.165, -.262 + i * .05], [.165, -.238 + i * .05], [.12, -.23 + i * .05]], 24); }); kleber(k, 'last', kx, 1.392, 2.42, -1.5708, 0, 0, .6);
  // ----- Andockkragen am Bug: Federring, Dichtlippe, sechs Riegel, Luke mit Fenster
  b.bei(0, -.21, -8.72, -1.5708, 0, 0, () => {
    b.stil({ f: GRAU, met: .7, tafel: -1, rau: .38 }); b.dreh([[1.02, -.06], [1.02, .1], [.86, .16], [.86, .5]], 48, false); for (let i = 0; i < 5; i++) { b.stil({ f: i % 2 ? KOHLE : '#383d40', met: .3, tafel: -1, rau: .7 }); b.reif([[.84, .17 + i * .07], [.94, .195 + i * .07], [.94, .215 + i * .07], [.84, .24 + i * .07]], 48); }
    b.stil({ f: STAHL, met: .75, tafel: -1, rau: .32 }); b.reif([[.8, .52], [1.12, .56], [1.17, .64], [1.17, 1.14], [1.1, 1.24], [.8, 1.24]], 60); b.stil({ f: ORANGE, met: .15, tafel: -1, rau: .5 }); b.reif([[1.16, .78], [1.19, .79], [1.19, .97], [1.16, .98]], 60); b.stil({ f: '#141516', met: 0, tafel: -1, rau: .85 }); b.reif([[.94, 1.22], [1.05, 1.22], [1.04, 1.3], [.95, 1.3]], 60);
    for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283 + .26; b.bei(Math.cos(w) * 1.17, .87, Math.sin(w) * 1.17, 0, -w, 0, () => { b.stil({ f: DUNKEL, met: .7, tafel: -1, rau: .4 }); b.kasten(.03, 0, 0, .14, .66, .26, .04); b.stil({ f: '#c9cdcc', met: .9, tafel: -1, rau: .22 }); b.kasten(-.04, .42, 0, .1, .2, .14, .03); }); b.stil({ f: STAHL, met: .85, tafel: -1, rau: .3 }); b.rohr([Math.cos(w + .5) * .99, .06, Math.sin(w + .5) * .99], [Math.cos(w + .5) * 1.0, .58, Math.sin(w + .5) * 1.0], .04, 8); }
    b.stil({ f: '#4b5154', met: .5, tafel: -1, rau: .5 }); b.dreh([[.8, 1.24], [.8, .72], [.72, .7], [.001, .78]], 48, false); b.stil({ f: GRAU, met: .7, tafel: -1, rau: .4 }); for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283; b.bei(Math.cos(w) * .5, .76, Math.sin(w) * .5, 0, -w, 0, () => b.kasten(0, 0, 0, .4, .06, .07, .02)); } b.reif([[.16, .76], [.26, .76], [.25, .84], [.17, .84]], 32); b.stil({ f: '#ffc98a', em: 1.2, tafel: -1 }); b.dreh([[.17, .8], [.001, .8]], 24);
  });
  // Sensorkopf am Kinn
  b.stil({ f: DUNKEL, met: .6, tafel: -1, rau: .4 }); b.bei(0, -1.3, -7.0, 3.14159, 0, 0, () => { b.dreh([[.34, -.12], [.34, .06], [.28, .1]], 32, false); b.stil({ f: '#0d1114', met: .3, tafel: -1, rau: .08 }); b.dreh([[.27, .08], [.25, .2], [.17, .3], [.001, .35]], 32); });
  // Kanzel mit Scheiben: eigenes, durchsichtiges Netz
  const glas = kanzel(b, fein); if (grob) { b.stil({ f: '#0a1016', rau: .08, met: .3, tafel: -1 }); for (const p of glas) b.flaeche(p); return b.netz(stoff); }
  const m = b.netz(stoff);
  const g = new Bau(); g.stil({ f: '#0a1016' }); for (const p of glas) g.flaeche(p);
  const scheiben = g.netz(new T.ShaderMaterial({ uniforms: licht, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec3 vN, vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform vec3 sonne, sonneFarbe, planetRichtung, planetFarbe; uniform vec4 lampe[4]; uniform vec3 lampeFarbe[4]; varying vec3 vN, vP;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP), r = reflect(-v, n); float f = .05 + .95 * pow(1. - max(dot(n, v), 0.), 4.), s = max(dot(r, sonne), 0.);
        vec3 c = planetFarbe * (.35 + 2.2 * smoothstep(-.2, .9, dot(r, planetRichtung))) * (.35 + f) + sonneFarbe * (pow(s, 900.) * 60. + pow(s, 40.) * .5) * f * 2.;
        for (int i = 0; i < 4; i++) { if (lampe[i].w <= 0.) continue; vec3 l = lampe[i].xyz - vP; float d = length(l), q = max(dot(r, l / d), 0.); c += lampeFarbe[i] / (d * d + 1.) * (pow(q, 300.) * 8. + pow(q, 24.) * .3) * f; }
        gl_FragColor = vec4(c, clamp(.38 + f, 0., 1.)); }` })); scheiben.renderOrder = 2;
  const schrift = k.netz(macheStoff({ bild: tafel() })); schrift.renderOrder = 1; m.add(scheiben, schrift); return m;
}
