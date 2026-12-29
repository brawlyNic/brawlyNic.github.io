// Baut Motorrad, Jeep und Fahrer: node werkzeug/raumstation/fahrzeuge.mjs [motorrad|jeep|person …], STRAHLEN=10 für eine schnelle Vorschau
// Formen aus dem Baukasten der Zwischenszenen (film/bau.js), dazu Umgebungsschatten je Ecke. Ergebnis: spiele/raumstation/daten/fahrzeuge/<name>.bin
// Vorn ist -z, y zeigt nach oben, der Ursprung liegt am Boden zwischen den Achsen. Teile mit punkt drehen sich im Spiel um diesen Punkt.
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as T from '../../spiele/raumstation/three.min.js';
import { Bau, wuerfeln } from '../../spiele/raumstation/film/bau.js';

const { sin, cos, abs, max, min, hypot, PI } = Math;
export const ORANGE = '#c8551c', HELL = '#c4c2b8', DUNKEL = '#22272a', GRAU = '#4a5154', GUMMI = '#101213', STAHL = '#8d9290', ANZUG = '#a7a69e', STOFF = '#2c3033';
const lack = (f, o) => ({ f, tafel: 1, rau: .42, met: .15, ...o }), metall = (f = STAHL, o) => ({ f, tafel: .6, rau: .34, met: .85, ...o }), matt = (f = DUNKEL, o) => ({ f, tafel: .4, rau: .68, met: .1, ...o }), gummi = o => ({ f: GUMMI, tafel: 0, rau: .86, met: 0, ...o }), stoff = (f = ANZUG, o) => ({ f, tafel: 0, rau: .9, met: 0, ...o });
/** Lampen: weg wählt die Schaltgruppe im Spiel: .2 Scheinwerfer, .4 Rücklicht, .6 Anzeigen */
const LICHT = { f: '#fff4e2', em: 1, weg: .2, tafel: 0 }, RUECK = { f: '#ff2a12', em: 1, weg: .4, tafel: 0 }, ANZEIGE = { f: '#ff9a4a', em: 1, weg: .6, tafel: 0 };

// ---------- Werkzeug ----------
/** Seitenprofil [[z, y], …] zwischen x0 und x1 mit Fase. enger verkleinert die Außenseite, so entstehen eingezogene Flanken */
function platte(b, P, x0, x1, fase = .012) {
  let A = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; } if (A < 0) P = [...P].reverse();
  const n = P.length, innen = P.map((p, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [c[0] - p[0], c[1] - p[1]], lu = hypot(...u) || 1, lv = hypot(...v) || 1, nu = [-u[1] / lu, u[0] / lu], nv = [-v[1] / lv, v[0] / lv], m = [nu[0] + nv[0], nu[1] + nv[1]], k = max(.35, (m[0] * nu[0] + m[1] * nu[1])); return [p[0] + m[0] / k * fase, p[1] + m[1] / k * fase]; });
  const dreiecke = T.ShapeUtils.triangulateShape(innen.map(p => new T.Vector2(p[0], p[1])), []), F = min(fase, abs(x1 - x0) * .49);
  const zu = (l, a) => { const u = l.map(p => new T.Vector3(...p)), k = u[1].clone().sub(u[0]).cross(u[2].clone().sub(u[0])); b.flaeche(k.dot(a) < 0 ? [...l].reverse() : l); };
  for (const [x, s] of [[max(x0, x1), 1], [min(x0, x1), -1]]) {
    for (const t of dreiecke) zu(t.map(i => [x, innen[i][1], innen[i][0]]), new T.Vector3(s, 0, 0));
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, d = new T.Vector3(s, -(P[j][0] - P[i][0]), P[j][1] - P[i][1]); zu([[x, innen[i][1], innen[i][0]], [x, innen[j][1], innen[j][0]], [x - s * F, P[j][1], P[j][0]], [x - s * F, P[i][1], P[i][0]]], d); }
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, X = max(x0, x1) - F, x = min(x0, x1) + F; zu([[x, P[i][1], P[i][0]], [X, P[i][1], P[i][0]], [X, P[j][1], P[j][0]], [x, P[j][1], P[j][0]]], new T.Vector3(0, -(P[j][0] - P[i][0]), P[j][1] - P[i][1])); }
}
/** Weicher Schlauch durch Punkte */
function bogen(b, P, r, n = 10, stufen = 5, ende = r) {
  const k = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), false, 'centripetal'), m = (P.length - 1) * stufen, fr = k.computeFrenetFrames(m), R = [];
  for (let i = 0; i <= m; i++) { const p = k.getPointAt(i / m), N = fr.normals[i], B = fr.binormals[i], q = r + (ende - r) * i / m; R.push(Array.from({ length: n }, (_, j) => { const w = j / n * 2 * PI; return [0, 1, 2].map(a => p.getComponent(a) + (N.getComponent(a) * cos(w) + B.getComponent(a) * sin(w)) * q); })); }
  b.huelle(R, { glatt: true });
}
const quer = (b, x, y, z, tun) => b.bei(x, y, z, 0, 0, -PI / 2, tun);          // y-Achse zeigt nach rechts (+x)
const rund = (b, x, y, z, r, l, n = 20, f = min(r, l) * .18) => quer(b, x - l / 2, y, z, () => b.dreh([[r - f, 0], [r, f], [r, l - f], [r - f, l]], n, false));
const weich = (a, c, k) => { const h = max(k - abs(a - c), 0) / k; return min(a, c) - h * h * k * .25; };
const glied = (p, a, c, r1, r2 = r1) => { const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], h = max(0, min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2 || 1))); return hypot(v[0] - u[0] * h, v[1] - u[1] * h, v[2] - u[2] * h) - (r1 + (r2 - r1) * h); };
const quader = (p, m, h, r) => { const q = [0, 1, 2].map(i => abs(p[i] - m[i]) - h[i] + r); return hypot(max(q[0], 0), max(q[1], 0), max(q[2], 0)) + min(max(...q), 0) - r; };
const kippen = (p, m, w) => { const y = p[1] - m[1], z = p[2] - m[2], c = cos(w), s = sin(w); return [p[0], m[1] + y * c + z * s, m[2] - y * s + z * c]; };

/** Rad um die x-Achse, Mitte im Ursprung */
function rad(b, { r, breit, felge, speichen, stollen, reihen, scheibe = 1, spikes = true }) {
  const h = breit / 2, z = r - felge, P = [[felge - .006, -h * .72], [felge + z * .28, -h * .96], [felge + z * .62, -h], [r - z * .16, -h * .88], [r - .012, -h * .62], [r - .006, 0], [r - .012, h * .62], [r - z * .16, h * .88], [felge + z * .62, h], [felge + z * .28, h * .96], [felge - .006, h * .72]];
  b.stil(gummi()); quer(b, 0, 0, 0, () => { b.reif(P, 56, true); for (const s of [-1, 1]) for (const q of [.45, .55]) b.reif([[felge + z * q, s * h * .96], [felge + z * q + .006, s * h * 1.03], [felge + z * q + .012, s * h * .96]], 40); });
  for (let i = 0; i < stollen; i++) for (let k = 0; k < reihen; k++) {
    const q = reihen === 1 ? 0 : k / (reihen - 1) * 2 - 1, w = (i + (k % 2) * .5) / stollen * 2 * PI, rand = abs(q) > .9, l = 2 * PI * r / stollen;
    b.bei(0, 0, 0, w, 0, 0, () => { b.stil(gummi({ rau: .8 })); b.bei(q * h * .8, r - (rand ? .012 : .003), 0, 0, k % 2 ? .22 : -.22, -q * .55, () => b.kasten(0, 0, 0, breit / reihen * (rand ? .92 : .74), .030, l * .56, .005)); if (spikes && !rand && (i + k) % 2 === 0) { b.stil(metall('#c9ccca')); b.bei(q * h * .8, r + .010, 0, 0, 0, 0, () => b.dreh([[.0052, 0], [.0045, .009], [.0012, .013]], 6, false)); } });
  }
  b.stil(metall('#5c6163', { rau: .4 })); quer(b, 0, 0, 0, () => b.reif([[felge - .030, -h * .66], [felge + .004, -h * .78], [felge + .008, -h * .70], [felge - .012, -h * .5], [felge - .020, 0], [felge - .012, h * .5], [felge + .008, h * .70], [felge + .004, h * .78], [felge - .030, h * .66], [felge - .038, 0]], 44, true));
  if (scheibe) { b.stil(metall('#9ba09f', { rau: .22 })); quer(b, h * .52 + .008, 0, 0, () => b.reif([[felge * .48, 0], [felge * .72, 0], [felge * .72, .005], [felge * .48, .005]], 40)); }
  b.stil(metall('#3c4143')); rund(b, 0, 0, 0, felge * .2, breit * 1.02, 24); b.stil(metall('#b0b4b2')); rund(b, 0, 0, 0, felge * .09, breit * 1.1, 16);
  for (let i = 0; i < speichen; i++) b.bei(0, 0, 0, i / speichen * 2 * PI, 0, 0, () => { b.stil(metall('#4b5052', { rau: .42 })); for (const s of [-1, 1]) b.balken([s * h * .12, felge * .15, s * felge * .06], [s * h * .34, felge - .024, s * felge * .16], felge * .10, felge * .075); });
}

/** Faust um eine Stange entlang x: Handrücken oben, Handgelenk hinten (+z). s: 1 rechte Hand, -1 linke */
const faust = s => (x, y, z) => {
  const p = [x * s, y, z]; let h = weich(glied(p, [-.026, .020, .036], [.028, .018, .036], .024, .023), glied(p, [-.004, .024, .048], [-.002, .030, .088], .031, .034), .03);
  [[-.037, .92], [-.0125, 1.02], [.0125, 1], [.036, .88]].forEach(([q, l], i) => { const k = [[q, .034, .026], [q * 1.03, .040 * l, -.010], [q * 1.04, .012, -.037 * l], [q * 1.02, -.024 * l, -.026], [q, -.031, .002]], r = i === 3 ? .0125 : .0138; let d = 9; for (let j = 1; j < k.length; j++) d = min(d, glied(p, k[j - 1], k[j], r - j * .0004)); for (const j of [1, 2]) d = weich(d, hypot(p[0] - k[j][0], p[1] - k[j][1], p[2] - k[j][2]) - r * 1.08, .004); h = weich(h, d, .006); });
  let d = min(glied(p, [-.034, .010, .044], [-.054, -.014, .020], .0165, .0150), glied(p, [-.054, -.014, .020], [-.036, -.034, -.006], .0150, .0135)); h = weich(h, d, .010);
  return h;
};
function hand(b, s) {
  b.stil(stoff(ANZUG)); b.sdf(faust(s), [-.085, -.06, -.065], [.085, .075, .125], .0042, p => p[2] < .008 || p[1] < -.004 ? lin('#3a3d3e') : abs(p[2] - .030) < .008 && p[1] > .036 ? lin(ORANGE) : lin(ANZUG));
  b.stil(stoff(ORANGE, { rau: .7 })); b.zwischen([-.003 * s, .0285, .080], [-.002 * s, .033, .118], l => b.dreh([[.036, 0], [.0405, .004], [.042, l * .5], [.0405, l - .004], [.036, l]], 24)); b.stil(metall('#3a3d3e', { rau: .4 })); b.zwischen([-.002 * s, .033, .118], [-.002 * s, .034, .126], l => b.dreh([[.040, 0], [.043, .001], [.043, l - .001], [.040, l]], 24));
}
export const HANDGELENK = [0, .034, .126], ARM = [.30, .275];
const lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => (v / 255) ** 2.2); };
const falten = (p, t, k) => (sin(t * k) * .5 + sin(t * k * 1.63 + p[0] * 31) * .35 + sin(t * k * .47 + p[2] * 23) * .4) * .0032;
/** Oberarm und Unterarm entlang y, beginnen im Ursprung */
function oberarm(b) { b.stil(stoff()); b.sdf((x, y, z) => { const p = [x, y, z]; return weich(glied(p, [0, 0, 0], [0, ARM[0], 0], .074, .056), hypot(x, y * .9, z) - .082, .05) + falten(p, y, 95); }, [-.1, -.1, -.1], [.1, ARM[0] + .07, .1], .011, p => p[1] > .10 && p[1] < .15 ? lin(ORANGE) : lin(ANZUG)); }
function unterarm(b) { b.stil(stoff()); b.sdf((x, y, z) => { const p = [x, y, z]; return weich(glied(p, [0, 0, 0], [0, ARM[1] * .4, 0], .059, .060), glied(p, [0, ARM[1] * .4, 0], [0, ARM[1], 0], .060, .043), .03) + falten(p, y, 105); }, [-.08, -.07, -.08], [.08, ARM[1] + .05, .08], .0095, () => lin(ANZUG)); b.stil(matt('#3a3d3e')); b.dreh([[.058, -.012], [.0665, -.006], [.0665, .03], [.058, .036]], 24); }

/** Sitzender Fahrer ohne Arme. H: Hüfte, S: Schultermitte, K: Kopf, Beine je Seite [Knie, Knöchel, Zehe] */
function fahrer(b, beine, { H, S, K, knie, fuss, zehe, breit = .1 }) {
  const mitte = (a, c, t) => a.map((v, i) => v + (c[i] - v) * t), w = Math.atan2(S[2] - H[2], S[1] - H[1]);
  b.stil(stoff()); b.sdf((x, y, z) => { const p = [abs(x), y, z]; let d = glied(p, [.075, H[1], H[2]], [.075, H[1] + .02, H[2] + .01], .125); d = weich(d, glied(p, [.07, ...mitte(H, S, .45).slice(1)], [.095, ...mitte(H, S, .86).slice(1)], .118, .128), .12); d = weich(d, glied(p, [.05, S[1] - .01, S[2]], [.185, S[1] - .015, S[2]], .098, .080), .07); return d + falten(p, y + z * .4, 62) * 1.3; }, [-.34, H[1] - .19, min(H[2], S[2]) - .24], [.34, S[1] + .16, max(H[2], S[2]) + .24], .021, p => abs(p[1] - H[1] - .10) < .022 ? lin(STOFF) : abs(p[0]) > .155 && p[1] > S[1] - .02 ? lin(ORANGE) : lin(ANZUG));
  // Rückengerät mit Flaschen und Schläuchen
  b.bei(0, mitte(H, S, .68)[1], mitte(H, S, .68)[2], w, 0, 0, () => {
    b.stil(lack(HELL, { rau: .5 })); b.kasten(0, .02, .215, .36, .44, .16, .035); b.stil(matt()); b.kasten(0, .02, .300, .26, .34, .022, .01); for (let i = 0; i < 6; i++) b.kasten(0, -.10 + i * .034, .314, .20, .012, .012, .003);
    b.stil(lack(ORANGE)); for (const s of [-1, 1]) { b.bei(s * .215, -.17, .2, 0, 0, 0, () => b.dreh([[.03, 0], [.052, .02], [.052, .30], [.036, .335], [.018, .345], [.018, .37]], 20)); b.stil(metall()); b.bei(s * .215, .19, .2, 0, 0, 0, () => b.dreh([[.024, 0], [.024, .03], [.012, .034], [.012, .05]], 12)); b.stil(lack(ORANGE)); }
    b.stil(RUECK); b.kasten(.12, .205, .298, .05, .014, .012, .003); b.stil(matt('#1a1d1f')); for (const s of [-1, 1]) { b.balken([s * .13, .27, .12], [s * .14, .24, -.115], .045, .014); b.balken([s * .14, .24, -.118], [s * .11, -.16, -.125], .045, .014); } b.kasten(0, .06, -.128, .23, .035, .014, .004); b.stil(metall('#3a3f41')); b.kasten(0, .02, -.140, .13, .10, .03, .01); b.stil(ANZEIGE); b.kasten(.03, .035, -.157, .04, .02, .004, .001);
  });
  // Helm: Schale, Visier, Kragen
  b.bei(...K, -.10, 0, 0, () => {
    b.stil(metall('#2c3033')); b.bei(0, 0, 0, .10 - w * .5, 0, 0, () => b.dreh([[.115, -.215], [.142, -.20], [.146, -.17], [.125, -.152]], 36)); b.stil(lack(HELL, { rau: .3 }));
    b.sdf((x, y, z) => { let d = weich(hypot(x / 1.0, y, z / 1.06) - .150, quader([x, y, z], [0, -.075, -.02], [.108, .075, .118], .05), .06); return max(d, -quader([x, y, z], [0, .005, -.165], [.118, .070, .085], .045)); }, [-.18, -.19, -.2], [.18, .18, .19], .0135, p => abs(p[0]) < .028 && p[1] > .06 ? lin(ORANGE) : lin(HELL));
    b.stil({ f: '#0a0d10', tafel: 0, rau: .08, met: .55 }); b.sdf((x, y, z) => max(hypot(x, y - .002, z / 1.04) - .144, quader([x, y, z], [0, .004, -.15], [.114, .066, .125], .04)), [-.15, -.1, -.18], [.15, .1, .02], .0135);
    b.stil(metall('#4b5052')); for (const s of [-1, 1]) { rund(b, s * .150, -.02, .01, .040, .026, 20); b.stil(matt('#1c1f21')); bogen(b, [[s * .11, -.11, -.10], [s * .15, -.17, -.02], [s * .14, -.22, .12]], .012, 8, 4); b.stil(metall('#4b5052')); } b.stil(LICHT); b.kasten(.135, .062, -.075, .02, .02, .03, .005);
  });
  // Beine und Stiefel
  for (const s of [-1, 1]) {
    const h = [s * breit, H[1] - .02, H[2] - .02], k = [s * knie[0], knie[1], knie[2]], f = [s * fuss[0], fuss[1], fuss[2]], z = [s * zehe[0], zehe[1], zehe[2]], lo = [0, 1, 2].map(i => min(h[i], k[i], f[i], z[i]) - .13), hi = [0, 1, 2].map(i => max(h[i], k[i], f[i], z[i]) + .13);
    beine.stil(stoff()); beine.sdf((x, y, q) => { const p = [x, y, q]; return weich(glied(p, h, k, .098, .070), glied(p, k, f, .069, .056), .05) + falten(p, y * 1.2 + q, 70); }, lo, hi, .020, p => hypot(p[0] - k[0], p[1] - k[1], p[2] - k[2]) < .085 ? lin('#5b5e5c') : lin(ANZUG));
    beine.stil(matt('#1b1e20', { tafel: 0, rau: .75 })); const m = mitte(f, z, .45); beine.sdf((x, y, q) => { const p = [x, y, q]; return weich(weich(glied(p, [f[0] + (k[0] - f[0]) * .32, f[1] + (k[1] - f[1]) * .32, f[2] + (k[2] - f[2]) * .32], f, .070, .062), glied(p, f, m, .058, .050), .04), glied(p, m, z, .050, .042), .03); }, lo, hi, .016);
    beine.stil(lack(ORANGE)); beine.zwischen(mitte(f, k, .30), mitte(f, k, .36), l => beine.dreh([[.068, 0], [.077, .003], [.077, l - .003], [.068, l]], 24)); beine.stil(metall()); for (const t of [.12, .22]) { const q = mitte(f, k, t); beine.kasten(q[0] + s * .068, q[1], q[2], .012, .02, .035, .004); }
  }
}

// ---------- Motorrad ----------
function motorrad() {
  const t = {}, neu = (n, punkt = [0, 0, 0], o = {}) => { const b = new Bau(); t[n] = { b, punkt, ...o }; return b; }, z = wuerfeln(77);
  const RAD = { r: .355, breit: .150, felge: .235, speichen: 6, stollen: 26, reihen: 5 };
  rad(neu('rad_v', [0, .365, -.80], { an: 'lenker' }), RAD); rad(neu('rad_h', [0, .365, .76]), { ...RAD, breit: .185, r: .362 });
  const k = neu('koerper');
  // Rahmen: Rückgrat, Unterzüge, Heck
  k.stil(lack(ORANGE, { rau: .38, met: .3 }));
  for (const s of [-1, 1]) {
    bogen(k, [[s * .035, 1.00, -.455], [s * .085, .90, -.30], [s * .125, .79, -.02], [s * .135, .66, .20], [s * .12, .47, .30], [s * .11, .335, .27]], .0205, 12);
    bogen(k, [[s * .035, .90, -.480], [s * .075, .68, -.36], [s * .10, .43, -.31], [s * .11, .30, -.20], [s * .11, .285, .05], [s * .11, .335, .27]], .0165, 10);
    k.rohr([s * .125, .77, .05], [s * .085, .865, .84], .0135, 10); k.rohr([s * .13, .56, .26], [s * .088, .84, .70], .0125, 10); k.rohr([s * .083, .80, -.18], [s * .092, .60, -.342], .012, 8);
  }
  k.rohr([-.10, .30, -.18], [.10, .30, -.18], .012, 8); k.rohr([-.12, .47, .30], [.12, .47, .30], .016, 10); k.stil(metall('#3a3f41')); k.zwischen([0, .875, -.497], [0, 1.045, -.426], l => k.dreh([[.034, 0], [.040, .012], [.036, .02], [.036, l - .02], [.040, l - .012], [.034, l]], 24));
  // Motor: Gehäuse, zwei Zylinder in V-Form mit Kühlrippen
  k.stil(metall('#54595b', { rau: .45 })); platte(k, [[-.25, .36], [-.21, .30], [.14, .295], [.22, .36], [.235, .47], [.15, .555], [-.10, .565], [-.235, .47]], -.118, .118, .022);
  k.stil(metall('#7a7f7f', { rau: .36 })); rund(k, .128, .425, -.09, .098, .05, 36); rund(k, -.130, .435, .09, .088, .055, 36); rund(k, -.128, .41, -.12, .068, .045, 30); k.stil(metall('#2b2f31')); rund(k, .156, .425, -.09, .062, .012, 30); rund(k, -.160, .435, .09, .052, .012, 30);
  k.stil(metall('#b9bdba', { rau: .25 })); for (let i = 0; i < 7; i++) { const w = i / 7 * 2 * PI; rund(k, .156, .425 + sin(w) * .083, -.09 + cos(w) * .083, .0062, .014, 6); rund(k, -.160, .435 + sin(w) * .073, .09 + cos(w) * .073, .0062, .012, 6); }
  for (const [zz, w] of [[-.115, -.52], [.055, .42]]) k.bei(0, .52, zz, w, 0, 0, () => {
    k.stil(metall('#3d4244', { rau: .5 })); k.bei(0, 0, 0, 0, 0, 0, () => k.dreh([[.056, 0], [.056, .20]], 24)); for (let i = 0; i < 9; i++) k.kasten(0, .035 + i * .0175, 0, .185 - abs(i - 4) * .004, .0062, .160, .0025);
    k.stil(metall('#6b7071', { rau: .32 })); k.kasten(0, .213, 0, .180, .050, .150, .014); k.stil(lack(ORANGE)); k.kasten(0, .248, 0, .130, .028, .118, .01); k.stil(metall('#c0c4c2')); for (const s of [-1, 1]) for (const q of [-1, 1]) k.bei(s * .076, .236, q * .060, 0, 0, 0, () => k.dreh([[.008, 0], [.008, .009], [.006, .012]], 6, false));
  });
  // Auspuff: beide Krümmer nach rechts, hochgezogener Topf mit Hitzeblech
  k.stil(metall('#8a7460', { rau: .3 })); bogen(k, [[.04, .70, -.265], [.10, .66, -.335], [.150, .50, -.330], [.165, .42, -.20], [.175, .47, .06], [.180, .60, .28]], .0205, 12); bogen(k, [[.06, .72, .185], [.13, .70, .215], [.165, .64, .25], [.180, .62, .32]], .0205, 12);
  k.stil(metall('#6a6f70', { rau: .3 })); k.zwischen([.182, .61, .27], [.200, .80, .90], l => { k.dreh([[.026, 0], [.050, .05], [.054, .08], [.054, l - .06], [.046, l - .01], [.030, l], [.026, l - .05], [.001, l - .05]], 28); k.stil(metall('#a3a8a6', { rau: .28 })); for (const q of [.12, l - .12]) k.bei(0, q, 0, 0, 0, 0, () => k.reif([[.054, 0], [.059, .002], [.059, .018], [.054, .02]], 28)); });
  k.stil(matt('#1b1e20')); k.bei(.238, .675, .50, -.29, 0, 0, () => { k.kasten(0, 0, 0, .010, .072, .34, .004); for (let i = 0; i < 7; i++) k.kasten(.006, 0, -.13 + i * .043, .006, .046, .016, .002); });
  // Tank, Sitzbank und Verkleidung als weiche Körper
  const tank = (x, y, q) => { let p = kippen([abs(x), y, q], [0, .90, -.18], .13), d = quader(p, [0, .895, -.17], [.150 - max(0, q + .02) * .30, .098, .275], .085); d = weich(d, quader(p, [.060, .90, -.30], [.094, .066, .125], .05), .05); d = max(d, -glied(p, [.215, .83, .02], [.24, .88, .22], .085)); return d; };
  k.stil(lack(HELL, { rau: .3 })); k.sdf(tank, [-.26, .74, -.52], [.26, 1.06, .16], .0125, p => abs(abs(p[0]) - .052) < .017 && p[1] > .92 ? lin(ORANGE) : p[1] < .845 ? lin(DUNKEL) : lin(HELL)); k.stil(metall('#2d3133')); k.bei(0, 1.003, -.21, .13, 0, 0, () => { k.dreh([[.046, -.02], [.046, .004], [.040, .010], [.001, .010]], 28); k.stil(metall('#b9bdba')); for (let i = 0; i < 6; i++) k.bei(cos(i * 1.047) * .036, .009, sin(i * 1.047) * .036, 0, 0, 0, () => k.dreh([[.005, 0], [.005, .004]], 6, false)); });
  for (const s of [-1, 1]) {
    k.stil(lack(ORANGE, { rau: .36 })); k.bei(s * .168, .79, -.36, 0, s * .16, s * .08, () => platte(k, [[-.16, .13], [-.20, .02], [-.10, -.17], [.04, -.24], [.12, -.10], [.20, .07], [.10, .13]], -.012, .012, .006)); k.stil(matt('#16191b')); for (let i = 0; i < 4; i++) k.bei(s * .182, .765 - i * .042, -.36 + i * .010, .38, s * .16, s * .08, () => k.kasten(0, 0, 0, .012, .013, .14 - i * .018, .004));
    k.stil(lack(HELL, { rau: .4 })); k.bei(s * .132, .735, .40, 0, -s * .05, 0, () => platte(k, [[-.20, .085], [-.17, -.05], [-.02, -.12], [.13, -.02], [.24, .105], [.02, .115]], -.010, .010, .005)); k.stil(matt(ORANGE, { tafel: 1 })); k.bei(s * .144, .752, .37, 0, -s * .05, 0, () => k.kasten(0, 0, 0, .006, .020, .20, .002));
  }
  k.stil(matt('#121416', { tafel: 0, rau: .78 })); k.sdf((x, y, q) => { const p = [abs(x), y, q], h = .885 + .055 * max(0, min(1, (q - .38) / .10)) - .02 * cos((q - .1) * 7); let d = quader(p, [0, h - .045, .37], [.105 + .028 * max(0, min(1, (q - .05) * 4)), .050, .385], .042); return d + (abs(((q * 22) % 1 + 1) % 1 - .5) < .07 && p[1] > h - .02 ? .0022 : 0); }, [-.17, .76, -.06], [.17, .98, .80], .0125);
  k.stil(matt()); platte(k, [[.62, .86], [.60, .80], [.80, .80], [1.03, .905], [1.02, .925], [.84, .885]], -.085, .085, .01); k.bei(0, .60, .98, -.42, 0, 0, () => { k.kasten(0, .06, 0, .19, .40, .012, .004); }); k.balken([0, .83, .86], [0, .70, .935], .05, .02); k.stil(RUECK); k.kasten(0, .900, 1.032, .15, .024, .016, .005);
  // Gepäckträger: zwei Kisten, Rolle, Kanister
  k.stil(metall('#2f3436', { rau: .5 })); for (const s of [-1, 1]) { bogen(k, [[s * .10, .93, .58], [s * .15, .965, .66], [s * .15, .97, 1.02], [s * .05, .97, 1.08], [0, .97, 1.08]], .0095, 8); bogen(k, [[s * .12, .90, .62], [s * .185, .87, .64], [s * .19, .52, .64], [s * .19, .50, .94], [s * .185, .87, .96], [s * .13, .95, .98]], .0095, 8); } for (let i = 0; i < 4; i++) k.rohr([-.15, .972, .70 + i * .09], [.15, .972, .70 + i * .09], .007, 8);
  const kiste = (x, y, q, br, h, tt) => { k.stil(lack('#6d7272', { rau: .45, met: .5 })); k.kasten(x, y, q, br, h, tt, .018); k.stil(matt('#2a2e30')); k.kasten(x, y + h * .27, q, br + .006, .012, tt + .006, .003); for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) k.kasten(x + a * (br / 2 - .018), y + c * (h / 2 - .02), q + e * (tt / 2 - .02), .042, .046, .046, .010); k.stil(metall('#a9adab')); for (const e of [-1, 1]) k.kasten(x + (x < 0 ? -1 : 1) * (br / 2 + .006), y + h * .24, q + e * tt * .26, .014, .055, .034, .004); };
  kiste(-.275, .69, .80, .16, .30, .36); k.stil(lack(ORANGE)); k.kasten(-.357, .66, .80, .006, .05, .16, .002);
  k.stil(lack(ORANGE)); k.bei(.262, .56, .93, 0, 0, 0, () => { k.dreh([[.03, -.02], [.062, 0], [.062, .24], [.044, .285], [.020, .295], [.020, .32]], 26); k.stil(metall()); k.bei(0, .32, 0, 0, 0, 0, () => k.dreh([[.026, 0], [.026, .028], [.012, .032], [.012, .05]], 14)); k.stil(matt('#1c1f21')); for (const q of [.05, .19]) k.reif([[.062, q], [.067, q + .002], [.067, q + .024], [.062, q + .026]], 26); });
  k.stil(stoff('#4c4f3f')); k.bei(0, 1.045, .86, 0, 0, 0, () => { rund(k, 0, 0, 0, .070, .42, 28, .02); k.stil(stoff('#33362b')); for (const s of [-1, 1]) rund(k, s * .13, 0, 0, .0735, .028, 28, .002); k.stil(matt('#101213')); rund(k, .212, 0, 0, .035, .008, 20); rund(k, -.212, 0, 0, .035, .008, 20); });
  k.stil(matt('#1b1e20')); bogen(k, [[-.135, .60, .20], [-.15, .66, .10], [-.12, .75, -.05]], .010, 8, 4); bogen(k, [[.262, .90, .93], [.20, .95, .80], [.14, .84, .50], [.13, .70, .20]], .009, 8, 5);
  // Fußrasten, Bremspedal, Unterfahrschutz, Kette
  k.stil(metall('#54595b')); for (const s of [-1, 1]) { k.balken([s * .11, .375, .235], [s * .225, .370, .230], .030, .018); for (let i = 0; i < 4; i++) k.kasten(s * (.15 + i * .022), .386, .230, .006, .010, .040, .002); k.rohr([s * .12, .37, .21], [s * .155, .395, .07], .008, 8); k.kasten(s * .170, .398, .06, .05, .012, .022, .004); }
  k.stil(metall('#767b7b', { rau: .5 })); k.bei(0, 0, 0, 0, 0, 0, () => { platte(k, [[-.37, .43], [-.385, .425], [-.27, .262], [.18, .250], [.18, .263], [-.262, .275]], -.115, .115, .004); });
  k.stil(metall('#2a2e30')); rund(k, -.160, .37, .225, .040, .012, 14); k.stil(matt('#15181a')); k.balken([-.160, .408, .225], [-.160, .438, .76], .010, .012); k.balken([-.160, .332, .225], [-.160, .292, .76], .010, .012); k.stil(matt(DUNKEL)); k.balken([-.160, .455, .30], [-.160, .478, .74], .024, .006);
  // Kotflügel hinten innen
  k.stil(matt('#1b1e20')); { const R = []; for (let i = 0; i <= 14; i++) { const w = -.35 + i / 14 * 1.75; R.push([w]); } for (let i = 0; i < 14; i++) { const P = w => [cos(w) * .425, sin(w) * .425]; const a = P(PI / 2 + .55 - i / 14 * 1.35), c = P(PI / 2 + .55 - (i + 1) / 14 * 1.35); k.balken([0, .40 + a[1], .74 + a[0]], [0, .40 + c[1], .74 + c[0]], .20, .008); } }
  // Schwinge und Federbein
  const sw = neu('schwinge', [0, .43, .235]); sw.stil(metall('#8b908f', { rau: .4 })); for (const s of [-1, 1]) { platte(sw, [[-.03, .035], [-.03, -.035], [.30, -.040], [.565, -.095], [.565, -.035], [.26, .055]], s * .118, s * .144, .007); sw.stil(metall('#2c3032')); rund(sw, s * .140, -.065, .525, .030, .024, 6, .003); sw.stil(metall('#8b908f', { rau: .4 })); } sw.kasten(0, 0, .075, .24, .055, .05, .012); sw.stil(metall('#c0c4c2', { rau: .2 })); rund(sw, 0, 0, 0, .017, .30, 14); rund(sw, 0, -.065, .525, .013, .34, 14);
  sw.stil(metall('#2c3032')); sw.kasten(.105, .035, .50, .035, .075, .06, .010); k.stil(metall('#4b5052')); k.rohr([0, .49, .35], [0, .76, .24], .020, 14); k.stil(lack(ORANGE)); { const P = []; for (let i = 0; i <= 84; i++) { const q = i / 84, w = q * 7 * 2 * PI; P.push([cos(w) * .036, .515 + q * .215, .340 - q * .088 + sin(w) * .036]); } k.leitung(P, .0065, 6); }
  // Seitenständer
  const st = neu('staender', [-.12, .315, .16]); st.stil(metall('#3a3f41')); st.rohr([0, 0, 0], [-.150, -.275, .055], .011, 10); st.bei(-.153, -.287, .058, 0, 0, .28, () => st.kasten(0, 0, 0, .062, .012, .046, .004));
  // Lenkung: Achse durch den Steuerkopf, geneigt. Alles in Fahrzeugkoordinaten gebaut
  const L = neu('lenker', [0, .955, -.448], { achse: [0, .9228, .3852] }), li = (x, y, q) => [x, y - .955, q + .448];
  const lb = (x, y, q, rx, ry, rz, f) => L.bei(...li(x, y, q), rx, ry, rz, f);
  for (const s of [-1, 1]) {
    L.stil(metall('#c6a24a', { rau: .22, met: .9 })); L.rohr(li(s * .098, .60, -.692), li(s * .098, 1.06, -.500), .0265, 20); L.stil(metall('#b8bcba', { rau: .14 })); L.rohr(li(s * .098, .375, -.800), li(s * .098, .62, -.684), .0205, 18); L.stil(metall('#54595b')); L.zwischen(li(s * .098, .345, -.812), li(s * .098, .440, -.770), l => L.dreh([[.022, 0], [.031, .012], [.031, l - .01], [.024, l]], 18)); L.stil(matt('#1b1e20')); L.zwischen(li(s * .098, .575, -.703), li(s * .098, .625, -.681), l => L.dreh([[.028, 0], [.0315, .004], [.0315, l]], 18));
  }
  L.stil(metall('#c0c4c2', { rau: .2 })); rund(L, ...li(0, .365, -.80), .0125, .245, 14); L.stil(metall('#4b5052')); lb(0, .885, -.572, .3948, 0, 0, () => L.kasten(0, 0, .025, .265, .034, .105, .012)); lb(0, 1.052, -.500, .3948, 0, 0, () => L.kasten(0, 0, .02, .265, .028, .105, .012));
  // Kotflügel vorn
  L.stil(lack(ORANGE, { rau: .36 })); { const R = []; for (let i = 0; i <= 28; i++) { const j = i / 28 * 16, w = PI * .5 - .95 + j / 16 * 1.62, r = .425 + .012 * sin(j / 16 * PI), b = .082 * (.55 + .45 * sin(PI * min(1, .15 + j / 16))), c = [cos(w) * r, sin(w) * r]; const e = (x, h) => li(x, .375 + sin(w) * (r + h), -.80 - cos(w) * (r + h) * -1); R.push([e(-b, -.018), e(-b * .8, .006), e(0, .017), e(b * .8, .006), e(b, -.018), e(b * .8, .000), e(0, .011), e(-b * .8, .000)]); } L.huelle(R, { glatt: true }); }
  L.stil(metall('#3a3f41')); for (const s of [-1, 1]) L.balken(li(s * .070, .775, -.76), li(s * .098, .66, -.675), .014, .010); L.kasten(...li(-.092, .40, -.68), .034, .085, .055, .010); 
  // Lampenmaske: kantige Verkleidung, darin zwei Scheinwerfer übereinander und Leuchtstreifen an den Seiten
  { const R = (x, y, q) => [x, y, q], seite = s => [[[s * .060, 1.115, -.655], [s * .118, 1.085, -.600], [s * .150, .985, -.585], [s * .128, .870, -.590], [s * .062, .835, -.640]], [[s * .060, 1.115, -.655], [s * .062, .835, -.640], [s * .056, .860, -.690], [s * .056, 1.085, -.700]]];
    L.stil(lack(HELL, { rau: .34 })); for (const s of [-1, 1]) for (const f of seite(s)) { const l = f.map(p => li(...p)); L.flaeche(s > 0 ? l : [...l].reverse()); L.stil(matt('#15181a')); const i = l.map(p => [p[0], p[1], p[2] + .010]); L.flaeche(s > 0 ? [...i].reverse() : i); L.stil(lack(HELL, { rau: .34 })); }
    L.stil(lack(ORANGE, { rau: .34 })); L.flaeche([R(-.060, 1.115, -.655), R(-.056, 1.085, -.700), R(.056, 1.085, -.700), R(.060, 1.115, -.655)].map(p => li(...p)).reverse()); L.flaeche([R(-.062, .835, -.640), R(.062, .835, -.640), R(.056, .860, -.690), R(-.056, .860, -.690)].map(p => li(...p)).reverse());
    L.stil(matt('#121517')); L.kasten(...li(0, .972, -.650), .112, .226, .080, .008); L.stil(matt('#1b1e20')); L.kasten(...li(0, .972, -.600), .20, .19, .05, .02);
    for (const y of [1.026, .920]) { L.stil(metall('#3a3f41', { rau: .25 })); L.kasten(...li(0, y, -.692), .098, .088, .014, .012); L.stil(matt('#0b0d0e', { rau: .2 })); L.kasten(...li(0, y, -.6975), .084, .074, .008, .010); L.stil(LICHT); lb(0, y, -.699, -PI / 2, 0, 0, () => L.dreh([[.029, 0], [.024, .006], [.001, .009]], 26)); L.stil(metall('#b9bdba', { rau: .15 })); lb(0, y, -.700, -PI / 2, 0, 0, () => L.reif([[.0295, 0], [.034, 0], [.034, .004], [.0295, .004]], 26)); }
    for (const s of [-1, 1]) { L.stil(LICHT); L.balken(li(s * .100, 1.060, -.6225), li(s * .106, .905, -.6165), .007, .010); } }
  L.stil({ f: '#0d1113', tafel: 0, rau: .1, met: .5 }); { const R = []; for (let i = 0; i <= 6; i++) { const u = i / 6 * 2 - 1, x = u * .115, q = .040 * u * u; R.push([li(x, 1.115, -.672 + q), li(x * .86, 1.245 - .035 * u * u, -.612 + q), li(x * .86, 1.245 - .035 * u * u, -.606 + q), li(x, 1.115, -.664 + q)]); } L.huelle(R); }
  // Lenkstange, Griffe, Handschützer, Anzeige
  L.stil(metall('#2d3234', { rau: .4 })); bogen(L, [li(-.395, 1.125, -.385), li(-.25, 1.128, -.425), li(-.12, 1.095, -.465), li(0, 1.092, -.470), li(.12, 1.095, -.465), li(.25, 1.128, -.425), li(.395, 1.125, -.385)], .0125, 12, 4); L.rohr(li(-.17, 1.118, -.448), li(.17, 1.118, -.448), .009, 10); for (const s of [-1, 1]) L.kasten(...li(s * .045, 1.080, -.480), .036, .05, .04, .008);
  for (const s of [-1, 1]) {
    L.stil(gummi()); L.zwischen(li(s * .275, 1.128, -.418), li(s * .402, 1.125, -.383), l => { L.dreh([[.016, 0], [.0215, .003], [.0215, .009], [.0172, .011], [.0172, l - .008], [.021, l - .006], [.020, l], [.001, l + .002]], 18); for (let i = 0; i < 9; i++) L.bei(0, .018 + i * .011, 0, 0, 0, 0, () => L.reif([[.0170, 0], [.0186, .001], [.0186, .005], [.0170, .006]], 18)); });
    L.stil(lack(HELL, { rau: .42 })); { const R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = s * (.215 + u * .225), q = -.475 + .015 * u + .075 * max(0, u - .55) ** 1.5 * 2.2, h = .048 + .022 * sin(u * PI) ; R.push([[x, 1.128 + h, q + .012], [x, 1.128, q - .010], [x, 1.128 - h, q + .010], [x, 1.128 - h, q + .016], [x, 1.128, q - .003], [x, 1.128 + h, q + .018]].map(p => li(...p))); } if (s < 0) R.reverse(); L.huelle(R); } L.stil(matt(ORANGE)); L.kasten(...li(s * .33, 1.128, -.482), .10, .016, .006, .002); L.stil(metall('#3a3f41')); L.rohr(li(s * .235, 1.120, -.43), li(s * .235, 1.120, -.472), .008, 8); L.rohr(li(s * .405, 1.125, -.382), li(s * .438, 1.125, -.44), .007, 8);
    L.stil(metall('#9aa09e', { rau: .25 })); L.leitung([li(s * .245, 1.118, -.45), li(s * .30, 1.112, -.462), li(s * .385, 1.112, -.437)], .0055, 8); L.stil(matt('#1c1f21')); L.kasten(...li(s * .248, 1.130, -.424), .034, .036, .04, .008); L.stil(ANZEIGE); L.kasten(...li(s * .246, 1.1485, -.414), .010, .003, .008, .001);
    L.stil(matt('#15181a')); bogen(L, [li(s * .245, 1.110, -.44), li(s * .17, 1.05, -.53), li(s * .09, .93, -.60), li(s * .085, .70, -.70)], .0055, 6, 4);
  }
  L.stil(matt('#15181a')); lb(0, 1.165, -.505, .80, 0, 0, () => { L.kasten(0, 0, 0, .188, .022, .112, .010); L.stil(matt('#2d3234')); L.kasten(0, -.02, 0, .06, .03, .06, .006); L.stil(metall('#7b807f')); for (const s of [-1, 1]) L.kasten(s * .087, .013, .030, .008, .004, .03, .001); }); L.stil(matt('#15181a')); L.rohr(li(-.03, 1.10, -.48), li(-.03, 1.155, -.505), .006, 8); L.rohr(li(.03, 1.10, -.48), li(.03, 1.155, -.505), .006, 8);
  const F = neu('fahrer'), be = neu('beine'); fahrer(F, be, { H: [0, .985, .36], S: [0, 1.405, .165], K: [0, 1.655, .085], knie: [.205, .800, -.055], fuss: [.200, .455, .275], zehe: [.205, .398, .085], breit: .09 });
  return t;
}

// ---------- Jeep ----------
function jeep() {
  const t = {}, neu = (n, punkt = [0, 0, 0], o = {}) => { const b = new Bau(); t[n] = { b, punkt, ...o }; return b; };
  const RAD = { r: .465, breit: .335, felge: .262, speichen: 7, stollen: 24, reihen: 6, scheibe: 1 }, AX = 1.35, SP = .82, k = neu('koerper');
  for (const [n, x, q] of [['rad_vl', -SP, -AX], ['rad_vr', SP, -AX], ['rad_hl', -SP, AX], ['rad_hr', SP, AX]]) t[n] = { gleich: 'rad_vl', punkt: [x, .475, q], spiegel: x > 0, b: n === 'rad_vl' ? new Bau() : null }; rad(t.rad_vl.b, RAD);
  const F1 = ORANGE;
  // Leiterrahmen, Achsen, Federn, Unterboden
  k.stil(metall('#2a2e30', { rau: .6 })); for (const s of [-1, 1]) k.kasten(s * .40, .50, 0, .09, .13, 3.75, .015); for (const q of [-1.6, -.7, .4, 1.6]) k.kasten(0, .50, q, .75, .09, .09, .012);
  for (const q of [-AX, AX]) { k.stil(metall('#3a3f41', { rau: .5 })); k.rohr([-.70, .475, q], [.70, .475, q], .048, 14); k.bei(.10, .475, q, 0, 0, 0, () => { rund(k, 0, 0, 0, .135, .16, 26, .04); }); for (const s of [-1, 1]) { k.stil(metall('#4b5052')); k.rohr([s * .60, .50, q + .10], [s * .52, .92, q + .06], .028, 12); k.stil(lack('#d9b233')); const P = []; for (let i = 0; i <= 72; i++) { const u = i / 72, w = u * 6 * 2 * PI; P.push([s * (.60 - .075 * u) + cos(w) * .062, .54 + u * .32, q - .02 + sin(w) * .062]); } k.leitung(P, .011, 6); k.stil(metall('#3a3f41')); k.rohr([s * .62, .44, q], [s * .42, .47, q + (q < 0 ? .75 : -.75)], .024, 10); } }
  k.stil(matt('#1b1e20')); k.kasten(0, .56, .05, 1.36, .05, 3.0, .01); k.stil(metall('#4b5052')); k.kasten(.05, .44, -.15, .30, .16, .75, .04);
  // Karosserie: Motorhaube, Seiten, Türausschnitt, Heck
  k.stil(lack(F1, { rau: .36 }));
  for (const s of [-1, 1]) platte(k, [[-1.82, 1.03], [-1.88, .98], [-1.88, .74], [-1.80, .70], [-1.72, .70], [-1.66, .92], [-1.52, 1.02], [-1.18, 1.02], [-1.02, .92], [-.92, .62], [-.66, .56], [-.66, 1.10], [-1.2, 1.095]], s * .58, s * .655, .012);
  for (const s of [-1, 1]) platte(k, [[-.68, .56], [.66, .56], [.80, .62], [.94, .93], [1.12, 1.03], [1.58, 1.03], [1.74, .93], [1.80, .72], [1.90, .72], [1.90, 1.12], [.40, 1.12], [.30, 1.06], [.20, .80], [.10, .76], [-.42, .76], [-.54, .82], [-.60, 1.12], [-.68, 1.12]], s * .70, s * .765, .014);
  { const R = []; for (const [q, y, b] of [[-1.86, .985, .56], [-1.84, 1.045, .585], [-1.70, 1.085, .60], [-1.2, 1.125, .615], [-.72, 1.150, .63], [-.64, 1.150, .63]]) R.push([[-b, y - .07, q], [-b, y - .02, q], [-b + .06, y, q], [-.30, y + .012, q], [-.26, y + .040, q], [0, y + .046, q], [.26, y + .040, q], [.30, y + .012, q], [b - .06, y, q], [b, y - .02, q], [b, y - .07, q], [0, y - .07, q]]); R.reverse(); k.huelle(R); }
  k.stil(matt('#15181a')); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.bei(s * .15, 1.158 + i * .0035 - .022, -1.32 + i * .075, .25, 0, 0, () => k.kasten(0, 0, 0, .17, .010, .042, .003)); k.kasten(0, 1.176, -1.0, .035, .012, .5, .003);
  k.stil(lack(HELL, { rau: .4 })); for (const s of [-1, 1]) { k.kasten(s * .659, .985, -1.02 + .17, .008, .05, .30, .002); k.kasten(s * .769, 1.045, 1.36, .008, .06, .90, .002); } k.kasten(0, 1.166, -.80, .24, .006, .16, .002);
  // Kotflügelverbreiterungen aus schwarzem Kunststoff
  for (const s of [-1, 1]) for (const q of [-AX, AX]) { k.stil(matt('#191c1e', { rau: .75 })); const A = [[-.66, .06], [-.59, .27], [-.44, .45], [-.22, .54], [.22, .54], [.44, .45], [.59, .27], [.66, .06]]; for (let i = 0; i < 7; i++) { const a = A[i], c = A[i + 1]; k.balken([s * .82, .50 + a[1], q + a[0]], [s * .82, .50 + c[1], q + c[0]], .31, .026); k.balken([s * .968, .485 + a[1], q + a[0]], [s * .968, .485 + c[1], q + c[0]], .022, .055); } k.stil(metall('#8d9290')); for (const a of A.slice(1, 7)) k.bei(s * .980, .485 + a[1], q + a[0], 0, 0, -s * PI / 2, () => k.dreh([[.010, 0], [.010, .004], [.005, .008]], 8, false)); }
  // Front: Grill, Scheinwerfer, Rammbügel, Winde, Haken
  k.stil(matt('#1b1e20')); k.kasten(0, .87, -1.845, 1.14, .27, .06, .015); k.stil(metall('#5c6163', { rau: .45 })); for (let i = 0; i < 9; i++) k.kasten(-.26 + i * .065, .875, -1.882, .022, .20, .025, .006);
  for (const s of [-1, 1]) { k.bei(s * .435, .885, -1.868, -PI / 2, 0, 0, () => { k.stil(metall('#2a2e30', { rau: .3 })); k.dreh([[.118, 0], [.118, .040], [.104, .050], [.096, .022], [.001, .014]], 36); k.stil(LICHT); k.reif([[.074, .024], [.090, .024], [.090, .034], [.074, .034]], 36); k.dreh([[.046, .020], [.038, .032], [.001, .036]], 26); k.stil(metall('#9ba09f', { rau: .2 })); k.kasten(0, .046, 0, .008, .006, .20, .002); k.kasten(0, .046, 0, .20, .006, .008, .002); }); k.stil({ f: '#ff8a2a', em: .55, weg: .6, tafel: 0 }); k.kasten(s * .60, .80, -1.888, .05, .06, .015, .005); }
  k.stil(metall('#23272a', { rau: .5 })); platte(k, [[-2.12, .60], [-2.14, .74], [-2.02, .79], [-1.86, .77], [-1.86, .56], [-2.02, .52]], -.80, .80, .02); for (const s of [-1, 1]) { bogen(k, [[s * .34, .76, -2.06], [s * .335, .98, -2.09], [s * .30, 1.10, -2.05], [s * .15, 1.12, -2.04], [0, 1.12, -2.04]], .026, 12); bogen(k, [[s * .37, .74, -2.05], [s * .62, .80, -2.03], [s * .70, .98, -1.99], [s * .56, 1.02, -2.02], [s * .335, 1.00, -2.08]], .021, 12); k.stil(lack(ORANGE)); bogen(k, [[s * .55, .70, -2.13], [s * .55, .69, -2.20], [s * .55, .62, -2.20], [s * .55, .61, -2.13]], .015, 8, 4); k.stil(metall('#23272a', { rau: .5 })); }
  k.stil(metall('#54595b')); rund(k, 0, .705, -2.10, .055, .34, 22); k.stil(metall('#a9adab', { rau: .35 })); for (let i = 0; i < 14; i++) rund(k, -.105 + i * .0162, .705, -2.10, .062, .0125, 18, .004); k.stil(matt('#1b1e20')); for (const s of [-1, 1]) k.kasten(s * .20, .705, -2.10, .09, .13, .13, .02); k.stil(lack(ORANGE)); k.kasten(0, .665, -2.175, .06, .07, .03, .01);
  // Frontscheibe: Rahmen, Glasrand, Wischer
  k.stil(metall('#23272a', { rau: .48 })); const S0 = [1.14, -.66], S1 = [1.70, -.40]; for (const s of [-1, 1]) k.balken([s * .70, S0[0], S0[1]], [s * .64, S1[0], S1[1]], .055, .045); k.balken([-.70, S0[0] + .015, S0[1]], [.70, S0[0] + .015, S0[1]], .05, .05); k.balken([-.66, S1[0], S1[1]], [.66, S1[0], S1[1]], .05, .05); k.stil(matt('#101213')); for (const s of [-1, 1]) { k.balken([s * .16 - .12, 1.175, -.685], [s * .16 + .20, 1.225, -.665], .014, .010); k.kasten(s * .16 - .12, 1.172, -.69, .04, .02, .03, .005); }
  // Überrollkäfig mit Lichtleiste
  k.stil(lack('#d6d3c8', { rau: .4, met: .3 })); const D = 1.78; for (const s of [-1, 1]) { bogen(k, [[s * .69, 1.12, -.58], [s * .655, 1.58, -.42], [s * .625, D, -.24], [s * .61, D + .02, .10], [s * .61, D + .02, .52]], .027, 12); bogen(k, [[s * .69, .62, .62], [s * .68, 1.25, .58], [s * .645, 1.66, .55], [s * .52, D + .02, .53], [0, D + .03, .53]], .029, 12); bogen(k, [[s * .61, D + .01, .56], [s * .66, 1.45, 1.18], [s * .69, 1.10, 1.74]], .025, 12); k.rohr([s * .64, 1.62, .56], [-s * .1, 1.18, .58], .017, 10); }
  k.rohr([-.625, D, -.24], [.625, D, -.24], .025, 12); k.rohr([-.61, D + .02, .16], [.61, D + .02, .16], .02, 12);
  k.stil(matt('#1b1e20')); k.kasten(0, D + .075, -.27, 1.10, .085, .085, .015); for (let i = 0; i < 6; i++) { const x = -.45 + i * .18; k.stil(metall('#2a2e30')); k.kasten(x, D + .075, -.317, .155, .068, .02, .006); k.stil({ ...LICHT, em: .85 }); k.kasten(x, D + .075, -.329, .128, .044, .008, .003); }
  // Dachträger: Planenrolle, Sandbleche, Kiste
  k.stil(metall('#2f3436', { rau: .5 })); for (const q of [.22, .50, .80]) k.rohr([-.60, D + .055 - max(0, q - .55) * 0, q > .6 ? .52 : q], [.60, D + .055, q > .6 ? .52 : q], .012, 8);
  k.stil(lack('#6d7272', { met: .5 })); for (const s of [-1, 1]) k.bei(0, 0, 0, 0, 0, 0, () => { k.kasten(s * .40, D + .080, .33, .30, .022, .46, .006); k.stil(matt('#1b1e20')); for (let i = 0; i < 5; i++) for (const a of [-.07, .07]) k.kasten(s * .40 + a, D + .092, .15 + i * .09, .075, .004, .045, .002); k.stil(lack('#6d7272', { met: .5 })); });
  // Innenraum: Armaturenbrett, Sitze, Mittelkonsole
  k.stil(matt('#22272a', { rau: .72 })); platte(k, [[-.68, 1.13], [-.68, .80], [-.52, .80], [-.40, .95], [-.38, 1.06], [-.44, 1.13]], -.70, .70, .02); k.stil(matt('#15181a')); k.bei(-.40, 1.145, -.46, 0, 0, 0, () => platte(k, [[-.10, .0], [-.06, .055], [.05, .070], [.085, .055], [.06, 0]], -.17, .17, .012));
  k.bei(.12, 1.02, -.395, .10, 0, 0, () => { k.stil(matt('#15181a')); k.kasten(0, .02, 0, .30, .16, .02, .006); for (let i = 0; i < 4; i++) { k.stil(metall('#9ba09f')); k.bei(-.105 + i * .07, -.028, .010, PI / 2, 0, 0, () => k.dreh([[.016, 0], [.015, .016], [.001, .018]], 14)); } for (let i = 0; i < 6; i++) { k.stil(i % 3 ? matt('#54595b') : ANZEIGE); k.kasten(-.11 + i * .044, .058, .012, .030, .022, .010, .003); } }); k.bei(.50, 1.0, -.40, .1, 0, 0, () => { k.stil(matt('#1b1e20')); k.kasten(0, 0, 0, .30, .13, .02, .008); k.stil(metall('#54595b')); k.rohr([-.12, .10, .03], [.12, .10, .03], .011, 10); for (const s of [-1, 1]) k.rohr([s * .12, .10, .03], [s * .12, .085, -.02], .010, 8); });
  k.stil(matt('#1b1e20')); k.kasten(0, .68, .10, .22, .22, .95, .03); k.stil(metall('#9ba09f')); k.rohr([0, .78, -.10], [.01, .98, -.15], .010, 10); k.stil(gummi()); k.bei(.01, .99, -.155, 0, 0, 0, () => k.dreh([[.012, -.02], [.028, .002], [.028, .022], [.012, .038], [.001, .04]], 18)); k.stil(lack(ORANGE)); k.rohr([.05, .79, .12], [.05, .87, -.04], .013, 10);
  for (const s of [-1, 1]) { k.stil(matt('#2a2d2b', { tafel: 0, rau: .85 })); k.sdf((x, y, q) => { const p = [abs(x - s * .40), y, q]; let d = quader(p, [0, .765, .17], [.225, .072, .25], .055); d = weich(d, quader(kippen(p, [0, 1.08, .46], .20), [0, 1.09, .455], [.215 - max(0, y - 1.2) * .5, .335, .055], .05), .05); d = weich(d, glied(p, [.205, .80, -.02], [.205, .815, .36], .040), .03); d = weich(d, glied(p, [.195, .95, .42], [.185, 1.25, .48], .042), .03); return d + (abs(((y * 14 + q * 3) % 1 + 1) % 1 - .5) < .06 && p[0] < .15 ? .004 : 0); }, [s * .40 - .29, .66, -.12], [s * .40 + .29, 1.50, .66], .021, p => abs(p[0] - s * .40) < .14 ? lin('#3b3e39') : lin('#1d2020')); k.stil(lack(ORANGE, { tafel: 0, rau: .8 })); k.balken([s * .30, 1.36, .485], [s * .30, .84, .335], .045, .006); }
  k.stil(gummi()); for (const s of [-1, 1]) k.kasten(s * .42, .592, -.30, .50, .012, .60, .004); k.stil(metall('#54595b')); for (const x of [-.52, -.40, -.30]) k.bei(x, .70, -.58, .5, 0, 0, () => { k.kasten(0, 0, 0, .06, .09, .012, .004); k.balken([0, .03, -.01], [0, .16, -.02], .012, .008); });
  k.bei(-.085, 1.228, -.470, -.36, 0, 0, () => { k.stil(matt('#15181a')); k.kasten(0, 0, -.004, .225, .104, .022, .008); k.stil(metall('#4b5052')); k.rohr([0, -.13, -.03], [0, -.02, -.014], .012, 10); });
  // Trittbretter, Schaufel, Kanister
  for (const s of [-1, 1]) { k.stil(metall('#23272a', { rau: .5 })); k.rohr([s * .86, .47, -.62], [s * .86, .47, .62], .034, 14); for (const q of [-.45, .45]) k.rohr([s * .86, .47, q], [s * .42, .50, q], .02, 10); k.stil(metall('#8d9290')); for (let i = 0; i < 5; i++) k.kasten(s * .86, .506, -.28 + i * .14, .05, .008, .08, .002); }
  // Ladefläche: Kisten, Kanister, Ersatzrad, Rückleuchten, Antenne
  k.stil(matt('#1b1e20')); k.kasten(0, .72, 1.28, 1.40, .04, 1.18, .008); k.stil(lack(F1)); k.kasten(0, .92, 1.88, 1.40, .40, .05, .012); k.kasten(0, .92, .74, 1.40, .40, .04, .010);
  k.stil(lack('#6d7272', { rau: .45, met: .5 })); k.kasten(-.33, .93, 1.18, .60, .36, .55, .02); k.stil(matt('#2a2e30')); k.kasten(-.33, 1.02, 1.18, .61, .014, .56, .003); for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) k.kasten(-.33 + a * .285, .93 + c * .165, 1.18 + e * .26, .06, .06, .06, .012); k.stil(metall('#a9adab')); for (const a of [-.16, .16]) k.kasten(-.33 + a, 1.00, 1.462, .05, .075, .016, .004); k.stil(lack(ORANGE)); k.kasten(-.33, .90, 1.459, .16, .05, .006, .002);
  k.stil(stoff('#4c4f3f')); k.bei(-.33, 1.20, 1.18, 0, 0, 0, () => { rund(k, 0, 0, 0, .095, .56, 28, .025); k.stil(stoff('#33362b')); for (const s of [-1, 1]) rund(k, s * .17, 0, 0, .099, .035, 28, .002); });
  for (let i = 0; i < 3; i++) { const x = .14 + i * .19; k.stil(lack(i === 1 ? '#7a2417' : '#5b5e45', { rau: .5 })); k.kasten(x, .98, 1.02, .16, .46, .34, .03); k.stil(lack(i === 1 ? '#5f1b11' : '#484b36', { rau: .5 })); for (const s of [-1, 1]) for (const w of [-.9, .9]) k.bei(x + s * .080, .98, 1.02, w * .75, 0, 0, () => k.kasten(0, 0, 0, .010, .34, .035, .003)); k.stil(metall('#2a2e30')); for (const a of [-.05, 0, .05]) k.rohr([x + a, 1.25, .93], [x + a, 1.25, 1.07], .009, 8); k.bei(x, 1.21, .90, -.6, 0, 0, () => k.dreh([[.026, 0], [.026, .035], [.020, .04]], 14)); }
  k.stil(lack(ORANGE)); for (const x of [.24, .50]) k.bei(x, .77, 1.50, 0, 0, 0, () => { k.dreh([[.04, 0], [.082, .02], [.082, .40], [.055, .455], [.024, .465], [.024, .49]], 28); k.stil(metall()); k.bei(0, .49, 0, 0, 0, 0, () => k.dreh([[.03, 0], [.03, .03], [.014, .034], [.014, .06]], 14)); k.stil(lack(ORANGE)); });
  k.bei(.0, 1.02, 2.06, 0, PI / 2, 0, () => rad(k, { ...RAD, reihen: 5, stollen: 20, breit: .28, scheibe: 0, spikes: false })); k.stil(metall('#23272a')); k.balken([0, .60, 1.93], [0, 1.02, 1.95], .16, .05); k.stil(metall('#23272a', { rau: .5 })); platte(k, [[1.90, .56], [1.90, .74], [2.04, .74], [2.06, .60], [2.0, .54]], -.80, .80, .02);
  for (const s of [-1, 1]) { k.stil(matt('#1b1e20')); k.kasten(s * .70, .95, 1.915, .11, .24, .04, .012); k.stil(RUECK); k.kasten(s * .70, .985, 1.937, .08, .13, .012, .004); k.stil({ f: '#ff8a2a', em: .45, weg: .6, tafel: 0 }); k.kasten(s * .70, .88, 1.937, .08, .05, .012, .004); }
  k.stil(matt('#101213')); k.bei(.66, 1.12, 1.80, 0, 0, 0, () => { k.dreh([[.022, 0], [.022, .03], [.012, .10]], 12); }); bogen(k, [[.66, 1.2, 1.80], [.665, 1.8, 1.83], [.68, 2.5, 1.90]], .0055, 6, 5, .0022); k.stil(lack(ORANGE, { tafel: 0 })); platte(k, [[1.905, 2.48], [1.89, 2.32], [2.16, 2.37]], .676, .681, .001);
  k.stil(metall('#54595b')); bogen(k, [[.69, 1.02, -.63], [.80, 1.10, -.66], [.80, 1.75, -.60], [.80, 1.86, -.60]], .036, 14); k.stil(matt('#15181a')); k.bei(.80, 1.86, -.60, 0, 0, 0, () => k.dreh([[.045, -.02], [.078, 0], [.078, .09], [.055, .115], [.001, .12]], 24));      // Schnorchel
  k.stil(metall('#9ba09f')); k.balken([-.775, 1.04, -.25 + .55], [-.775, 1.04, 1.02 + .55], .030, .024); k.stil(metall('#54595b')); k.bei(-.79, 1.04, .22, 0, 0, 0, () => platte(k, [[-.14, .09], [-.19, .0], [-.14, -.09], [.08, -.08], [.10, 0], [.08, .08]], -.008, .008, .004));
  for (const s of [-1, 1]) { k.stil(matt('#1b1e20')); k.balken([s * .70, 1.20, -.62], [s * .88, 1.30, -.58], .02, .02); k.kasten(s * .93, 1.32, -.57, .20, .14, .045, .018); k.stil({ f: '#5b6870', tafel: 0, rau: .05, met: 1 }); k.kasten(s * .93, 1.32, -.545, .175, .115, .004, .002); }
  // Lenkrad
  const L = neu('lenker', [-.40, 1.105, -.265], { achse: [0, .40, .9165] }); L.bei(0, 0, 0, PI / 2 - .4115, 0, 0, () => { L.stil(gummi({ rau: .7 })); const R = []; for (let i = 0; i <= 44; i++) { const w = i / 44 * 2 * PI; R.push(Array.from({ length: 10 }, (_, j) => { const q = -j / 10 * 2 * PI, r = .178 + cos(q) * .0150; return [cos(w) * r, sin(q) * .0150, sin(w) * r]; })); } L.huelle(R, { glatt: true, vorn: false, hinten: false }); L.stil(metall('#4b5052')); for (const w of [0, PI, PI / 2]) L.balken([cos(w) * .05, -.012, sin(w) * .05], [cos(w) * .172, 0, sin(w) * .172], .008, .032); L.stil(matt('#15181a')); L.dreh([[.03, -.045], [.062, -.02], [.062, .004], [.045, .018], [.001, .022]], 26); L.stil(lack(ORANGE)); L.dreh([[.018, .02], [.016, .025], [.001, .026]], 18); L.stil(metall('#2a2e30')); L.rohr([0, -.32, 0], [0, -.03, 0], .022, 12); });
  const F = neu('fahrer'), be = neu('beine'); F.bei(-.40, 0, 0, 0, 0, 0, () => be.bei(-.40, 0, 0, 0, 0, 0, () => fahrer(F, be, { H: [0, .93, .27], S: [0, 1.37, .33], K: [0, 1.625, .285], knie: [.13, .925, -.195], fuss: [.12, .655, -.49], zehe: [.12, .70, -.63], breit: .09 })));
  return t;
}
function person() { const t = {}, neu = n => { const b = new Bau(); t[n] = { b, punkt: [0, 0, 0] }; return b; }; hand(neu('hand_l'), -1); hand(neu('hand_r'), 1); oberarm(neu('oberarm')); unterarm(neu('unterarm')); return t; }

// ---------- Dreiecke verfeinern, Umgebungsschatten, Datei ----------
const KANTE = .15;
function dreiecke(b, mass = KANTE) {
  const aus = []; const E = i => ({ p: b.P.slice(i * 3, i * 3 + 3), n: b.N.slice(i * 3, i * 3 + 3), u: b.U.slice(i * 2, i * 2 + 2), f: b.F.slice(i * 4, i * 4 + 4), e: b.E.slice(i * 4, i * 4 + 4) });
  const halb = (a, c) => { const m = k => a[k].map((v, i) => (v + c[k][i]) / 2), n = m('n'), l = hypot(...n) || 1; return { p: m('p'), n: n.map(v => v / l), u: m('u'), f: m('f'), e: a.e }; }, d = (a, c) => hypot(a.p[0] - c.p[0], a.p[1] - c.p[1], a.p[2] - c.p[2]);
  const teile = (a, c, e, tief) => { const l = [d(a, c), d(c, e), d(e, a)], m = max(...l); if (m <= mass || tief > 9) { const u = new T.Vector3(...c.p).sub(new T.Vector3(...a.p)).cross(new T.Vector3(...e.p).sub(new T.Vector3(...a.p))); if (u.lengthSq() > 1e-16) aus.push(a, c, e); return; } if (l[0] === m) { const h = halb(a, c); teile(a, h, e, tief + 1); teile(h, c, e, tief + 1); } else if (l[1] === m) { const h = halb(c, e); teile(a, c, h, tief + 1); teile(a, h, e, tief + 1); } else { const h = halb(e, a); teile(a, c, h, tief + 1); teile(h, c, e, tief + 1); } };
  for (let i = 0; i < b.P.length / 3; i += 3) teile(E(i), E(i + 1), E(i + 2), 0); return aus;
}
/** Hüllquaderbaum für Strahlen */
function baum(D) {
  const n = D.length / 9, idx = Array.from({ length: n }, (_, i) => i), mitte = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) mitte[i * 3 + a] = (D[i * 9 + a] + D[i * 9 + 3 + a] + D[i * 9 + 6 + a]) / 3;
  const bau = l => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const i of l) for (let k = 0; k < 9; k++) { const v = D[i * 9 + k], a = k % 3; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } const K = { lo, hi }; if (l.length <= 6) { K.l = l; return K; } let a = 0; for (const q of [1, 2]) if (hi[q] - lo[q] > hi[a] - lo[a]) a = q; l.sort((x, y) => mitte[x * 3 + a] - mitte[y * 3 + a]); const h = l.length >> 1; K.a = bau(l.slice(0, h)); K.b = bau(l.slice(h)); return K; }, wurzel = bau(idx);
  return (o, d, weit) => { const st = [wurzel]; let best = weit; const v = [1 / (d[0] || 1e-12), 1 / (d[1] || 1e-12), 1 / (d[2] || 1e-12)];
    while (st.length) { const K = st.pop(); let t0 = 0, t1 = best; for (let a = 0; a < 3; a++) { const p = (K.lo[a] - o[a]) * v[a], q = (K.hi[a] - o[a]) * v[a]; t0 = max(t0, min(p, q)); t1 = min(t1, max(p, q)); } if (t0 > t1) continue; if (!K.l) { st.push(K.a, K.b); continue; }
      for (const i of K.l) { const q = i * 9, ax = D[q + 3] - D[q], ay = D[q + 4] - D[q + 1], az = D[q + 5] - D[q + 2], bx = D[q + 6] - D[q], by = D[q + 7] - D[q + 1], bz = D[q + 8] - D[q + 2], hx = d[1] * bz - d[2] * by, hy = d[2] * bx - d[0] * bz, hz = d[0] * by - d[1] * bx, det = ax * hx + ay * hy + az * hz; if (abs(det) < 1e-14) continue; const f = 1 / det, sx = o[0] - D[q], sy = o[1] - D[q + 1], sz = o[2] - D[q + 2], u = (sx * hx + sy * hy + sz * hz) * f; if (u < 0 || u > 1) continue; const cx = sy * az - sz * ay, cy = sz * ax - sx * az, cz = sx * ay - sy * ax, w = (d[0] * cx + d[1] * cy + d[2] * cz) * f; if (w < 0 || u + w > 1) continue; const t = (bx * cx + by * cy + bz * cz) * f; if (t > 1e-4 && t < best) best = t; } } return best; };
}
function schreiben(name, teile, boden) {
  const liste = Object.entries(teile), netze = {};
  for (const [n, t] of liste) if (t.b) netze[n] = dreiecke(t.b);
  // Sperrende Dreiecke in Ruhelage. Fahrer und Beine beschatten nur sich selbst, sie sind nicht immer da
  const P = []; const lage = (n, p) => { let t = teile[n], q = p; const m = t.spiegel ? [-q[0], q[1], -q[2]] : q; q = [m[0] + t.punkt[0], m[1] + t.punkt[1], m[2] + t.punkt[2]]; return q; };
  for (const [n, t] of liste) if (!/fahrer|beine|hand|arm/.test(n)) for (const e of netze[t.gleich || n]) P.push(...lage(n, e.p)); const selbst = []; for (const [n] of liste) if (/fahrer|beine/.test(n)) for (const e of netze[n]) selbst.push(...e.p);
  const strahl = P.length && baum(P), ich = selbst.length && baum(selbst), R = [], z = wuerfeln(5); const STRAHLEN = +process.env.STRAHLEN || 40; for (let i = 0; i < STRAHLEN; i++) { const u = (i + .5) / STRAHLEN, r = Math.sqrt(u), w = i * 2.39996; R.push([cos(w) * r, sin(w) * r, Math.sqrt(1 - u)]); }
  const kopf = { teile: {} }, stuecke = []; let ab = 0, ges = 0;
  for (const [n, t] of liste) {
    const T0 = kopf.teile[n] = { punkt: t.punkt, ...t.achse && { achse: t.achse }, ...t.an && { an: t.an }, ...t.gleich && t.gleich !== n && { gleich: t.gleich, spiegel: !!t.spiegel } }; if (!t.b) continue;
    const E = netze[n], karte = new Map(), ecken = [], ix = []; for (const e of E) { const s = [...e.p.map(v => Math.round(v * 2e4)), ...e.n.map(v => Math.round(v * 60)), ...e.f.map(v => Math.round(v * 200)), ...e.e.map(v => Math.round(v * 100)), ...e.u.map(v => Math.round(v * 500))].join(); let i = karte.get(s); if (i === undefined) { karte.set(s, i = ecken.length); ecken.push(e); } ix.push(i); }
    const person = /fahrer|beine/.test(n), frei = person ? ich : /hand|arm/.test(n) ? null : strahl;
    for (const e of ecken) { if (!frei) { e.ao = 1; continue; } const N = new T.Vector3(...e.n), a = abs(N.y) < .9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0), X = a.cross(N).normalize(), Y = N.clone().cross(X), o = (person ? e.p : lage(n, e.p)).map((v, i) => v + e.n[i] * .004); let s = 0; for (const r of R) { const d = [0, 1, 2].map(i => X.getComponent(i) * r[0] + Y.getComponent(i) * r[1] + N.getComponent(i) * r[2]); let q = frei(o, d, .7); if (boden && d[1] < -.02) { const w = -o[1] / d[1]; if (w < q) q = max(q > w ? w + .25 : q, .05); } s += q >= .7 ? 1 : (q / .7) ** 1.2 * .7; } e.ao = s / R.length; }
    const N = ecken.length, gross = ecken.reduce((m, e) => max(m, abs(e.p[0]), abs(e.p[1]), abs(e.p[2])), 0) * 1.0001, pos = new Int16Array(N * 3), nrm = new Int8Array(N * 4), uv = new Float32Array(N * 2), fa = new Uint8Array(N * 4), ei = new Uint8Array(N * 4), ind = N > 65535 ? new Uint32Array(ix) : new Uint16Array(ix); const B = v => max(0, min(255, Math.round(v * 255)));
    ecken.forEach((e, i) => { for (let a = 0; a < 3; a++) { pos[i * 3 + a] = Math.round(e.p[a] / gross * 32767); nrm[i * 4 + a] = Math.round(e.n[a] * 127); fa[i * 4 + a] = B(Math.sqrt(max(0, e.f[a]))); } fa[i * 4 + 3] = B(e.f[3]); uv.set(e.u, i * 2); ei[i * 4] = B(e.e[0]); ei[i * 4 + 1] = B(e.e[1]); ei[i * 4 + 2] = B(e.e[3] ? e.e[3] : 0); if (e.f[3] > 0) ei[i * 4 + 2] = B(e.e[2]); ei[i * 4 + 3] = B(e.ao); });
    const dazu = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = ab; stuecke.push(b); ab += b.length; if (ab % 4) { stuecke.push(Buffer.alloc(4 - ab % 4)); ab += 4 - ab % 4; } return o; };
    Object.assign(T0, { mass: gross / 32767, ecken: N, zahl: ix.length, gross: N > 65535, pos: dazu(pos), nrm: dazu(nrm), uv: dazu(uv), farbe: dazu(fa), eig: dazu(ei), index: dazu(ind) }); ges += ix.length / 3; console.log(' ', n, N, 'Ecken', ix.length / 3, 'Dreiecke');
  }
  let j = Buffer.from(JSON.stringify(kopf)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const l = Buffer.alloc(4); l.writeUInt32LE(j.length); const g = zlib.gzipSync(Buffer.concat([l, j, ...stuecke]), { level: 9 }), ziel = new URL('../../spiele/raumstation/daten/fahrzeuge/', import.meta.url); fs.mkdirSync(ziel, { recursive: true }); fs.writeFileSync(new URL(name + '.bin', ziel), g); console.log(name, ges, 'Dreiecke', (g.length / 1024).toFixed(0), 'KB');
}
const ALLE = { motorrad, jeep, person }, wahl = process.argv.slice(2);
for (const n of wahl.length ? wahl : Object.keys(ALLE)) { console.time(n); schreiben(n, ALLE[n](), n !== 'person'); console.timeEnd(n); }
