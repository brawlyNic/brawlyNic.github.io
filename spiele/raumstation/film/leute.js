// Menschen für die Zwischenszenen: Edda und Kaja. Körper aus weichen Abstandsformen, Arme mit zwei Gelenken und Zielpunkt.
// Gesichter bleiben im Schatten, hinter Glas oder abgewandt, dafür sind die Figuren gebaut.
import * as T from '../three.min.js';
import { Bau, farbe } from './bau.js';

/** Stoff für Modelle aus dem Baukasten, die in einem Raum stehen. Danach spiel.beleuchte(objekt) rufen. */
export function raumstoff({ glut = 1 } = {}) {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  m.userData.mund = { value: 0 }; m.userData.lid = { value: 0 }; m.userData.froh = { value: 0 };          // 0..1, bewegen Gesichter (nur Haut)
  m.onBeforeCompile = s => {
    s.uniforms.mund = m.userData.mund; s.uniforms.lid = m.userData.lid; s.uniforms.froh = m.userData.froh;
    s.vertexShader = 'uniform float mund, lid, froh; attribute vec4 farbe, eig; varying vec4 vF; varying vec3 vE; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = farbe; vE = eig.xyz; vO = position; if (eig.z < -.5 && position.z > .03) { float a = abs(position.x), u = smoothstep(.0888, .0862, position.y) * smoothstep(.030, .048, position.y + .02) * smoothstep(.055, .012, a) * smoothstep(.03, .075, position.z); float ecke = smoothstep(.006, .023, a) * smoothstep(.050, .028, a) * smoothstep(.066, .082, position.y) * smoothstep(.120, .096, position.y); transformed.y += froh * .0058 * ecke; transformed.x += froh * .0026 * sign(position.x) * ecke; transformed.z -= froh * .0012 * ecke; transformed.z += froh * .0022 * smoothstep(.012, .0, abs(position.y - .122)) * smoothstep(.022, .038, a) * smoothstep(.060, .046, a); transformed.y -= mund * .0085 * u; transformed.z -= mund * .0030 * u; transformed.y += mund * .0012 * smoothstep(.0885, .0905, position.y) * smoothstep(.102, .094, position.y) * smoothstep(.022, .008, a); float q = (a - .0312) / .0150, o = smoothstep(.1475, .1505, position.y) * smoothstep(.1625, .1555, position.y) * max(0., 1. - q * q) * smoothstep(.070, .078, position.z); transformed.y -= lid * .0105 * o; transformed.z += lid * .0016 * o; }');
    s.fragmentShader = `uniform float mund; varying vec4 vF; varying vec3 vE; varying vec3 vO;
float korn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = vec4(0., 57., 113., 170.) + dot(i, vec3(1., 57., 113.)); vec4 a = fract(sin(h) * 43758.5), b = fract(sin(h + 1.) * 43758.5); vec4 q = mix(a, b, f.x); return mix(mix(q.x, q.y, f.y), mix(q.z, q.w, f.y), f.z); }
` + s.fragmentShader.replace('#include <color_fragment>', `float fleck = korn(vO * 21.) * .6 + korn(vO * 90.) * .4; bool haut = vE.z < -.5 && vE.z > -1.5, haar = vE.z < -1.5; float straehne = 0.;
        if (haut) { float pore = korn(vO * 1500.); diffuseColor.rgb *= vF.rgb * (.90 + .14 * fleck + .12 * (pore - .5)); float ax = abs(vO.x), lippe = (abs(vO.y - .0880 + ax * ax * 2.) / .0082 + max(0., ax - .012) / .012) + (korn(vO * vec3(900., 160., 300.)) - .5) * .12; if (vO.z > .07) diffuseColor.rgb *= mix(vec3(1.), vec3(.80, .50, .47), smoothstep(1.06, .74, lippe) * .85); float spalt = smoothstep(.0030, .0012, abs(vO.y - .0875 + vO.x * vO.x * 2.2)) * smoothstep(.022, .015, abs(vO.x)) * step(.07, vO.z); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .004, .003), spalt * smoothstep(.04, .3, mund)); }
        else if (haar) { float w = atan(vO.x, vO.z + .02); straehne = korn(vec3(w * 70., vO.y * 14., 3.)) * .6 + korn(vec3(w * 190., vO.y * 20., 9.)) * .4; diffuseColor.rgb *= vF.rgb * (.35 + 1.25 * straehne * straehne); }
        else diffuseColor.rgb *= vF.rgb * (.6 + .6 * fleck) * (.85 + .3 * korn(vO * 420.));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vE.x + (haar ? (.5 - straehne) * .5 : (fleck - .5) * .2), .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vE.y;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vF.rgb * vF.a * ${glut.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => 'baukasten' + glut; return m;
}

const weich = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
/** Glied zwischen a und b mit zwei Radien; flach staucht die Tiefe (z) */
function glied(x, y, z, a, b, r1, r2, flach = 1) { const B0 = b[0] - a[0], B1 = b[1] - a[1], B2 = (b[2] - a[2]) / flach, p0 = x - a[0], p1 = y - a[1], p2 = (z - a[2]) / flach, h = Math.max(0, Math.min(1, (p0 * B0 + p1 * B1 + p2 * B2) / (B0 * B0 + B1 * B1 + B2 * B2 || 1e-9))); return (Math.hypot(p0 - B0 * h, p1 - B1 * h, p2 - B2 * h) - (r1 + (r2 - r1) * h)) * Math.min(1, flach); }
const kugel = (x, y, z, c, r) => { const u = (x - c[0]) / r[0], v = (y - c[1]) / r[1], w = (z - c[2]) / r[2], l = Math.hypot(u, v, w); return (l - 1) * Math.min(...r); };
const falten = (x, y, z, s) => .0045 * Math.sin(y * 62 + Math.sin(x * 23 + s) * 2.2 + z * 17) + .003 * Math.sin(x * 48 - y * 31 + Math.sin(z * 29) * 1.7);

// Haltungen: Hüfte, Brust, Hals; Knie und Füße links, rechts
export const HALTUNG = {
  steht: { huefte: [0, .96, 0], brust: [0, 1.28, -.01], hals: [0, 1.46, 0], beine: [[[.10, .92, 0], [.11, .50, .03], [.12, .08, -.02]], [[-.10, .92, 0], [-.11, .50, .03], [-.12, .08, -.02]]] },
  sitzt: { huefte: [0, .50, 0], brust: [0, .82, .05], hals: [0, .99, .09], beine: [[[.10, .50, .03], [.13, .52, .43], [.13, .09, .42]], [[-.10, .50, .03], [-.13, .52, .43], [-.13, .09, .42]]] },
  boden: { huefte: [0, .13, 0], brust: [0, .43, .07], hals: [0, .59, .13], beine: [[[.10, .14, .03], [.33, .19, .33], [-.05, .07, .40]], [[-.10, .14, .03], [-.33, .19, .33], [.07, .09, .50]]] },
};
const ARM = .275, UNTER = .25;

function hand(b, haut, zeigt = false) {      // rechte Hand, Handgelenk im Ursprung, Finger nach -y, Handfläche nach +z; leicht gekrümmt
  const F = (x, l, k) => [[x, -.085, 0], [x * 1.12, -.085 - l * .45, .008 + k * .02], [x * 1.12, -.085 - l * .78, .018 + k * .05], [x * 1.08, -.085 - l * .95, .03 + k * .08]];
  const finger = [F(-.030, .078, .5), F(-.010, .088, .42), F(.011, .082, .5), F(.030, .064, .62)], daumen = [[-.026, -.025, .008], [-.052, -.056, .022], [-.055, -.088, .036]];
  if (zeigt) { finger[0] = F(-.030, .082, .06); for (const [i, x] of [[1, -.010], [2, .011], [3, .030]]) finger[i] = [[x, -.082, 0], [x, -.112, .026], [x, -.088, .046], [x, -.060, .036]]; daumen.splice(0, 3, [-.026, -.030, .010], [-.040, -.062, .034], [-.012, -.086, .050]); }      // nur der Zeigefinger gestreckt
  b.stil({ f: haut, tafel: 0, rau: .62, met: 0 }); b.sdf((x, y, z) => {
    let d = glied(x, y, z, [-.014, -.03, 0], [-.018, -.08, 0], .026, .022, .62); d = weich(d, glied(x, y, z, [.014, -.03, 0], [.018, -.08, 0], .026, .021, .62), .02); d = weich(d, glied(x, y, z, [0, .03, 0], [0, -.02, 0], .024, .026, .75), .02);
    for (const f of [...finger, daumen]) { let e = 1; for (let i = 1; i < f.length; i++) e = weich(e, glied(x, y, z, f[i - 1], f[i], .0112 - i * .0008, .0106 - i * .0008), .004); d = weich(d, e, .009); } return d; }, [-.08, -.2, -.04], [.06, .06, .11], .005);
}
// Gesichter: Maße in Metern, Ursprung im Nacken, Blick nach +z. Augenhöhe y = .148
const GESICHT = {
  edda: { haut: '#ab836d', haar: '#7d7870', alter: .8, kinn: -.002, nase: .94, backe: 1.05, dutt: true, ansatz: .020, weich: 1, braue: '#5e574e', iris: '#4c5a5c' },
  kaja: { haut: '#ab7e66', haar: '#2b1c14', alter: .15, kinn: -.002, nase: .92, backe: 1, zopf: true, ansatz: .013, weich: 1, iris: '#4a3420' },
  falk: { haut: '#96705c', haar: '#6c665e', alter: 1.1, kinn: .006, nase: 1.18, backe: .8, bart: true, breit: 1.05, iris: '#6b7f86' },
};
const mischen = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, k))), glocke = (x, y, z, c, r) => Math.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) / (r * r));
export function kopf(wer, stoff) {
  const G = GESICHT[wer], k = new T.Group(), o = new Bau(), W = G.breit || 1, AX = .0312, AY = .148, AZ = .0735, haut = farbe(G.haut), rot = farbe('#8a3b31'), dunkel = farbe('#33211b'), bartF = farbe(G.haar), z0 = G.alter;
  const form = (X, y, z) => {
    const x = Math.abs(X) / W; let d = kugel(x, y, z, [0, .176, -.006], [.0735, .088, .092]);                                  // Schädel
    d = weich(d, kugel(x, y, z, [0, .165, .040], [.058, .056, .046]), .03); d = weich(d, kugel(x, y, z, [0, .108, .036], [.049, .060, .050]), .035);       // Stirn, Gesicht
    d = weich(d, glied(x, y, z, [0, -.05, -.014], [0, .09, -.006], .047, .043), .030); d = weich(d, glied(x, y, z, [.050, .112, .010], [.012, .063 + G.kinn * .4, .066], .013, .012), .026);      // Hals, Kiefer
    d = weich(d, kugel(x, y, z, [0, .061 + G.kinn * .3, .072 + G.kinn], [.016, .0125, .012]), .018);                                             // Kinn
    if (G.weich) d = weich(d, kugel(x, y, z, [.034, .098, .054], [.022, .026, .020]), .03);                                      // vollere Wangen
    d = weich(d, kugel(x, y, z, [.043, .1275, .058], [.019 * G.backe, .012, .014]), .022);                                              // Wangenknochen
    d = weich(d, glied(x, y, z, [.010, .1655, .0835], [.044, .1665, .069], .0065, .0055), .014);                                     // Brauenbogen
    d = Math.max(d, -kugel(x, y, z, [AX, AY - .001, AZ + .020], [.0165, .0100, .0145])) ; d = weich(d, kugel(x, y, z, [AX, AY, AZ - .001], [.0148, .0128, .0135]), .006);            // Augenhöhle, Lider
    const q = (x - AX) / .0138, spalt = Math.abs(y - AY + .0008 - .0012 * q) - .0050 * (1 - q * q) * (1 - .18 * z0); if (z > AZ - .004) d = Math.max(d, -spalt * .8);
    d = weich(d, glied(x, y, z, [0, .158, .0805], [0, .1215, .0975 + .005 * (G.nase - 1) * 4], .0062, .0085 * G.nase), .010); d = weich(d, kugel(x, y, z, [.0105 * G.nase, .1165, .0900], [.0066, .0062, .0088]), .006); d = Math.max(d, -kugel(x, y, z, [.0062 * G.nase, .1100, .0935], [.0032, .0045, .0048]));       // Nase
    const m = .0885, bogen = m + .0012 * Math.cos(x * 260) - x * x * 2.2; d = weich(d, kugel(x, y, z, [0, m, .0735], [.028, .017, .018]), .012);                        // Mundpartie
    d = weich(d, glied(x, y, z, [.004, m + .0042, .0912], [.0205, m - .0002, .0815], G.weich ? .0042 : .0036, .0014), .0032); d = weich(d, glied(x, y, z, [0, m - .0052, .0905], [.0185, m - .0022, .0815], G.weich ? .0054 : .0046, .0016), .0032); d = Math.max(d, -(glied(x, bogen + (y - bogen), z, [0, m - .0004, .0965], [.0235, m - .0012, .0855], .0011, .0008)));
    if (G.weich) d = weich(d, kugel(x, y, z, [0, .0755, .0755], [.017, .0085, .0095]), .012);
    d = weich(d, glied(x, y, z, [0, .098, .0905], [0, .108, .0905], .002, .002), .006);
    const u = [(x - .0735), (y - .134) * .96 + (z + .004) * .28, (z + .004) * .96 - (y - .134) * .28], ohr = Math.hypot(u[1] / .029, u[2] / .0165); d = weich(d, Math.max(Math.abs(u[0] - .004 - Math.max(0, -u[2]) * .35) - .0035, (ohr - 1) * .0165), .005); d = Math.max(d, -Math.max((Math.hypot((u[1] - .002) / .0165, (u[2] - .002) / .0085) - 1) * .0085, .0035 - u[0]));      // Ohr
    if (z0 > .5) { d += .0011 * z0 * glockeLinie(x, y, [.016, .112], [.031, .084], .0035); d += .0007 * z0 * glockeLinie(x, y, [.020, .1335], [.040, .1355], .0028); if (y > .178 && z > .04) d += .00045 * z0 * Math.max(0, Math.sin((y + x * x * 3) * 640)); }          // Falten
    return d; };
  const anstrich = ([X, y, z]) => { const x = Math.abs(X) / W; let c = haut; c = mischen(c, rot, .16 * glocke(x, y, z, [.042, .118, .066], .024) + .20 * glocke(x, y, z, [0, .118, .100], .014) + .3 * glocke(x, y, z, [.08, .134, 0], .022) + .16 * glocke(x, y, z, [AX, AY, AZ + .012], .017)); const q = (x - AX) / .0145, li = Math.abs(Math.abs(y - AY + .0008) - .0052 * Math.max(0, 1 - q * q)); if (z > AZ && Math.abs(q) < 1.05) c = mischen(c, dunkel, .85 - li / .0021);
    if (G.bart) { const u = (y < .083 + x * .55 || (y < .107 && y > .092 && x < .034)) && y > .035 && z > .0 ? 1 : 0; c = mischen(c, bartF, u * .75); } return c; };
  o.stil({ f: haut, tafel: 0, rau: .50, met: 0 }); o.s.weg = -1; o.sdf(form, [-.10, -.075, -.115], [.10, .285, .125], .0043, anstrich);
  // Augen
  const iris = farbe(G.iris), weiss = farbe('#c9c3ba'), schwarz = farbe('#050505'); o.stil({ f: weiss, tafel: 0, rau: .07, met: 0 }); for (const s of [-1, 1]) { const c = [s * AX * W, AY - .0008, AZ - .0012]; o.sdf((x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - .0128, [c[0] - .015, c[1] - .015, c[2] - .002], [c[0] + .015, c[1] + .015, c[2] + .016], .0011, p => { const r = Math.hypot(p[0] - c[0], p[1] - c[1] - .0004); return r < .0023 ? schwarz : r < .0060 ? mischen(iris, schwarz, (r - .0048) / .0014) : mischen(weiss, rot, (r - .0075) / .02); }); }
  // Brauen
  o.stil({ f: G.braue || G.haar, tafel: 0, rau: .8, met: 0 }); o.s.weg = -2; for (const s of [-1, 1]) o.sdf((X, y, z) => { const x = X * s / W, linie = Math.min(strich2(x, y, [.0125, .1655], [.031, .1712], G.weich ? .0024 : .0034), strich2(x, y, [.031, .1712], [.047, .1655], G.weich ? .0015 : .0022)); return Math.max(form(X, y, z) - .0016, linie) + .0008 * Math.sin(x * 2300 + y * 1100); }, [Math.min(s * .006, s * .055), .158, .050], [Math.max(s * .006, s * .055), .180, .102], .0020);
  // Haar
  o.stil({ f: G.haar, tafel: 0, rau: .55, met: 0 }); o.s.weg = -2; const str = (x, y, z) => .0014 * Math.sin(Math.atan2(x, z + .03) * 58 + y * 40) + .0009 * Math.sin(Math.atan2(x, z + .03) * 131 + y * 25);
  o.sdf((X, y, z) => { const x = Math.abs(X) / W; let d = kugel(x, y, z, [0, .180, -.010], G.weich ? [.0865, .1010, .1020] : [.0815, .0945, .0975]); const ansatz = Math.max((z - .060 - (G.ansatz || 0) * .5) - (y - .205 + (G.ansatz || 0)) * 1.25 - Math.max(0, .03 - x) * .15 - (G.weich ? Math.max(0, x - .012) * .55 : 0), .095 - y + Math.max(0, z + .01) * 1.9 - Math.max(0, x - .06) * .6); d = Math.max(d, ansatz * .7); if (G.zopf) d = weich(d, glied(x, y, z, [0, .20, -.095], [0, .195, -.115], .024, .026), .018); if (G.dutt) d = weich(d, kugel(x, y, z, [0, .195, -.112], [.036, .036, .032]), .014);
    if (G.zopf) d = weich(d, weich(glied(X, y, z, [0, .19, -.125], [.01, .06, -.135], .027, .024), glied(X, y, z, [.01, .06, -.135], [.022, -.06, -.115], .024, .009), .02), .012); return d + str(X, y, z); }, [-.11, -.09, -.17], [.11, .29, .13], .0058);
  if (G.bart) { o.s.weg = -2; o.stil({ f: G.haar, tafel: 0, rau: .75, met: 0 }); o.s.weg = -2; o.sdf((X, y, z) => { const x = Math.abs(X); let d = form(X, y, z) - .007 - .004 * glocke(x, y, z, [0, .05, .08], .03); d = Math.max(d, y - (.080 + x * .75), .030 - y + Math.max(0, .06 - z) * .35, (.012 - z) * .7); let s = form(X, y, z) - .0048; s = Math.max(s, y - .1065 + x * .28, .0955 - y - x * .30, x - .034, .05 - z); return Math.min(d, s) + .0011 * Math.sin(X * 900 + y * 300) + .0008 * Math.sin(X * 1700 - y * 500 + z * 800); }, [-.09, .02, -.02], [.09, .145, .125], .0036); }
  k.add(o.netz(stoff)); return k;
}
const strich2 = (x, y, a, b, r) => { const ux = b[0] - a[0], uy = b[1] - a[1], h = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy))); return Math.hypot(x - a[0] - ux * h, y - a[1] - uy * h) - r; };
const glockeLinie = (x, y, a, b, r) => { const ux = b[0] - a[0], uy = b[1] - a[1], h = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy))); return Math.exp(-((x - a[0] - ux * h) ** 2 + (y - a[1] - uy * h) ** 2) / (r * r)); };
export class Figur {
  /** wer: 'edda' | 'kaja' | 'falk' | 'jona' (Jona ohne Kopf: helm als Netz mitgeben) */
  constructor(wer, haltung, stoff, helm = null) {
    const h = HALTUNG[haltung], edda = wer === 'edda', haut = GESICHT[wer]?.haut || '#4a4d4c', anzug = { edda: '#454a3f', kaja: '#2a3a46', falk: '#5a3f2a', jona: '#a7a69e' }[wer], kragen = { edda: '#4d5348', kaja: '#2c3d49', falk: '#6e6353', jona: '#c8551c' }[wer], g = this.gruppe = new T.Group(), H = h.huefte, B = h.brust, N = h.hals; this.h = h;
    // Rumpf und Beine in einem Stück
    const k = new Bau(); k.stil({ f: anzug, tafel: 0, rau: .92, met: 0 });
    const beine = h.beine, box = [[-.5, 0, -.24], [.5, N[1] + .06, Math.max(...beine.flat().map(p => p[2])) + .16]];
    k.sdf((x, y, z) => {
      let d = glied(x, y, z, H, [B[0], B[1] - .05, B[2]], .150, .142, .74); d = weich(d, glied(x, y, z, [-.115, B[1] + .085, B[2] + .01], [.115, B[1] + .085, B[2] + .01], .078, .078, .92), .10); d = weich(d, glied(x, y, z, [0, B[1], B[2]], [N[0], N[1] - .02, N[2] - .005], .11, .062, .9), .07);
      for (const [o, kn, f] of beine) { let e = glied(x, y, z, o, kn, .098, .070); e = weich(e, glied(x, y, z, kn, f, .069, .056), .04); d = weich(d, e, .055); }
      return d + falten(x, y, z, edda ? 1 : 4); }, box[0], box[1], .021);
    // Kragen, Gurt, Taschen, Rückenschild
    k.stil({ f: kragen, tafel: 0, rau: .9 }); k.bei(N[0], N[1] - .035, N[2] - .005, .12, 0, 0, q => q.dreh([[.070, 0], [.076, .02], [.070, .05], [.060, .052], [.058, .02]], 20));
    const kipp = Math.atan2(B[2] - H[2], B[1] - H[1]); k.bei(H[0], H[1] + .06, H[2], kipp, 0, 0, q => { const ring = r => Array.from({ length: 26 }, (_, i) => { const a = -i / 26 * 6.283; return [Math.cos(a) * .160 * r, 0, Math.sin(a) * .122 * r]; }); q.stil({ f: '#2a2622', tafel: 0, rau: .6 }); q.huelle([ring(1).map(p => [p[0], -.02, p[2]]), ring(1.03).map(p => [p[0], 0, p[2]]), ring(1).map(p => [p[0], .02, p[2]])], { glatt: true, vorn: false, hinten: false }); });
    k.bei(B[0], B[1] + .03, B[2] - .108, kipp, 0, 0, q => { q.stil({ f: edda ? '#c3c7c4' : '#c8551c', tafel: 0, rau: .8 }); q.kasten(0, 0, 0, .20, .055, .012, .004); });
    for (const [, , f] of beine) { k.stil({ f: '#23211f', tafel: 0, rau: .7 }); k.bei(f[0], f[1], f[2], 0, haltung === 'boden' ? f[0] * 9 : 0, 0, q => { q.sdf((x, y, z) => Math.max(weich(glied(x, y, z, [0, .02, -.01], [0, -.03, .02], .058, .05), glied(x, y, z, [0, -.035, -.02], [0, -.045, .13], .045, .042, 1), .03), -y - .08), [-.08, -.09, -.1], [.08, .1, .2], .017); }); }
    g.add(k.netz(stoff));
    this.kopf = helm || kopf(wer, stoff); this.kopf.position.set(...N); g.add(this.kopf);
    // Arme
    this.arme = [1, -1].map(s => {
      const a = { s, schulter: new T.Vector3(s * .175, B[1] + .085, B[2] + .012), ober: new T.Group(), unter: new T.Group(), hand: new T.Group() }, u = new Bau(), v = new Bau(), w = new Bau();
      u.stil({ f: anzug, tafel: 0, rau: .92, met: 0 }); u.sdf((x, y, z) => glied(x, y, z, [0, 0, 0], [0, -ARM, 0], .062, .049) + falten(x, y, z, 7), [-.09, -ARM - .08, -.09], [.09, .09, .09], .0165);
      v.stil({ f: anzug, tafel: 0, rau: .92, met: 0 }); v.sdf((x, y, z) => Math.max(glied(x, y, z, [0, 0, 0], [0, -UNTER + .015, 0], .049, .038) + falten(x, y, z, 2), -UNTER + .02 - y), [-.08, -UNTER - .04, -.08], [.08, .08, .08], .0155); v.stil({ f: kragen, tafel: 0, rau: .9 }); v.bei(0, -UNTER + .012, 0, 0, 0, 0, q => q.dreh([[0, .005], [.034, 0], [.041, .004], [.042, .03], [.038, .034]], 18));
      hand(w, haut); const wn = w.netz(stoff); wn.scale.x = s;
      a.ober.add(u.netz(stoff)); a.unter.add(v.netz(stoff)); a.hand.add(wn); a.offen = wn; a.bauZeigend = () => { const q = new Bau(); hand(q, haut, true); const n = q.netz(stoff); n.scale.x = s; a.hand.add(n); return n; }; g.add(a.ober, a.unter, a.hand); return a;
    });
    for (const s of [0, 1]) this.greife(s, this.arme[s].schulter.clone().add(new T.Vector3((s ? -1 : 1) * .06, -.46, .08)));
  }
  /** Hand mit gestrecktem Zeigefinger statt offener Hand; Netz entsteht beim ersten Gebrauch (am besten schon beim Vorbereiten aufrufen) */
  zeige(seite, ja = true) { const a = this.arme[seite]; if (ja) a.zeigend ||= a.bauZeigend(); if (a.zeigend) a.zeigend.visible = ja; a.offen.visible = !ja; return this; }
  /** Hand zum Punkt (Figurkoordinaten). seite 0 = links (+x), 1 = rechts. dreh = Euler der Hand, sonst folgt sie dem Unterarm */
  greife(seite, p, { ellbogen = [seite ? -.5 : .5, -1, -.35], dreh = null } = {}) {
    const a = this.arme[seite], S = a.schulter, d = v1.copy(p).sub(S), l = Math.min(d.length(), (ARM + UNTER) * .995), x = (l * l + ARM * ARM - UNTER * UNTER) / (2 * l), hoch = Math.sqrt(Math.max(0, ARM * ARM - x * x)); d.normalize(); const e = v2.fromArray(ellbogen); e.addScaledVector(d, -e.dot(d)).normalize();
    const E = v3.copy(S).addScaledVector(d, x).addScaledVector(e, hoch), H = v4.copy(S).addScaledVector(d, l); a.ober.position.copy(S); a.ober.quaternion.setFromUnitVectors(UNTEN, v5.copy(E).sub(S).normalize()); a.unter.position.copy(E); a.unter.quaternion.setFromUnitVectors(UNTEN, v5.copy(H).sub(E).normalize()); a.hand.position.copy(H); if (dreh) a.hand.rotation.set(...dreh); else a.hand.quaternion.copy(a.unter.quaternion); return this;
  }
}
const UNTEN = new T.Vector3(0, -1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3();
