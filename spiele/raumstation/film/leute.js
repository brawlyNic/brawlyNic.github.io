// Menschen für die Zwischenszenen: Edda und Kaja. Körper aus weichen Abstandsformen, Arme mit zwei Gelenken und Zielpunkt.
// Gesichter bleiben im Schatten, hinter Glas oder abgewandt, dafür sind die Figuren gebaut.
import * as T from '../three.min.js';
import { Bau, wuerfeln } from './bau.js';

/** Stoff für Modelle aus dem Baukasten, die in einem Raum stehen. Danach spiel.beleuchte(objekt) rufen. */
export function raumstoff({ glut = 1 } = {}) {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec4 farbe, eig; varying vec4 vF; varying vec2 vE; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = farbe; vE = eig.xy; vO = position;');
    s.fragmentShader = `varying vec4 vF; varying vec2 vE; varying vec3 vO;
float korn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = vec4(0., 57., 113., 170.) + dot(i, vec3(1., 57., 113.)); vec4 a = fract(sin(h) * 43758.5), b = fract(sin(h + 1.) * 43758.5); vec4 q = mix(a, b, f.x); return mix(mix(q.x, q.y, f.y), mix(q.z, q.w, f.y), f.z); }
` + s.fragmentShader.replace('#include <color_fragment>', 'float fleck = korn(vO * 21.) * .6 + korn(vO * 90.) * .4; diffuseColor.rgb *= vF.rgb * (.6 + .6 * fleck) * (.85 + .3 * korn(vO * 420.));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vE.x + (fleck - .5) * .2, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vE.y;')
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
export class Figur {
  /** wer: 'edda' | 'kaja' */
  constructor(wer, haltung, stoff) {
    const h = HALTUNG[haltung], edda = wer === 'edda', haut = edda ? '#86624e' : '#946650', anzug = edda ? '#454a3f' : '#2a3a46', g = this.gruppe = new T.Group(), H = h.huefte, B = h.brust, N = h.hals; this.h = h;
    // Rumpf und Beine in einem Stück
    const k = new Bau(); k.stil({ f: anzug, tafel: 0, rau: .92, met: 0 });
    const beine = h.beine, box = [[-.5, 0, -.24], [.5, N[1] + .06, Math.max(...beine.flat().map(p => p[2])) + .16]];
    k.sdf((x, y, z) => {
      let d = glied(x, y, z, H, [B[0], B[1] - .05, B[2]], .150, .142, .74); d = weich(d, glied(x, y, z, [-.115, B[1] + .085, B[2] + .01], [.115, B[1] + .085, B[2] + .01], .078, .078, .92), .10); d = weich(d, glied(x, y, z, [0, B[1], B[2]], [N[0], N[1] - .02, N[2] - .005], .11, .062, .9), .07);
      for (const [o, kn, f] of beine) { let e = glied(x, y, z, o, kn, .098, .070); e = weich(e, glied(x, y, z, kn, f, .069, .056), .04); d = weich(d, e, .055); }
      return d + falten(x, y, z, edda ? 1 : 4); }, box[0], box[1], .021);
    // Kragen, Gurt, Taschen, Rückenschild
    k.stil({ f: edda ? '#4d5348' : '#2c3d49', tafel: 0, rau: .9 }); k.bei(N[0], N[1] - .035, N[2] - .005, .12, 0, 0, q => q.dreh([[.070, 0], [.076, .02], [.070, .05], [.060, .052], [.058, .02]], 20));
    const kipp = Math.atan2(B[2] - H[2], B[1] - H[1]); k.bei(H[0], H[1] + .06, H[2], kipp, 0, 0, q => { const ring = r => Array.from({ length: 26 }, (_, i) => { const a = -i / 26 * 6.283; return [Math.cos(a) * .160 * r, 0, Math.sin(a) * .122 * r]; }); q.stil({ f: '#2a2622', tafel: 0, rau: .6 }); q.huelle([ring(1).map(p => [p[0], -.02, p[2]]), ring(1.03).map(p => [p[0], 0, p[2]]), ring(1).map(p => [p[0], .02, p[2]])], { glatt: true, vorn: false, hinten: false }); });
    k.bei(B[0], B[1] + .03, B[2] - .108, kipp, 0, 0, q => { q.stil({ f: edda ? '#c3c7c4' : '#c8551c', tafel: 0, rau: .8 }); q.kasten(0, 0, 0, .20, .055, .012, .004); });
    for (const [, , f] of beine) { k.stil({ f: '#23211f', tafel: 0, rau: .7 }); k.bei(f[0], f[1], f[2], 0, haltung === 'boden' ? f[0] * 9 : 0, 0, q => { q.sdf((x, y, z) => Math.max(weich(glied(x, y, z, [0, .02, -.01], [0, -.03, .02], .058, .05), glied(x, y, z, [0, -.035, -.02], [0, -.045, .13], .045, .042, 1), .03), -y - .08), [-.08, -.09, -.1], [.08, .1, .2], .017); }); }
    g.add(k.netz(stoff));
    // Kopf
    this.kopf = new T.Group(); this.kopf.position.set(...N); const o = new Bau(); o.stil({ f: haut, tafel: 0, rau: .6, met: 0 });
    o.sdf((x, y, z) => { let d = kugel(x, y, z, [0, .165, .005], [.073, .094, .090]); d = weich(d, kugel(x, y, z, [0, .108, .040], [.050, .056, .052]), .045); d = weich(d, glied(x, y, z, [0, -.05, -.012], [0, .08, -.004], .052, .048), .03); d = weich(d, glied(x, y, z, [0, .150, .090], [0, .120, .107], .008, .012), .018);
      for (const s of [-1, 1]) { d = weich(d, kugel(x, y, z, [s * .074, .135, -.002], [.010, .030, .018]), .012); d = Math.max(d, -weichK(kugel(x, y, z, [s * .030, .150, .096], [.018, .011, .016]))); d = weich(d, kugel(x, y, z, [s * .030, .149, .078], [.015, .011, .013]), .003); d = weich(d, glied(x, y, z, [s * .014, .171, .092], [s * .048, .172, .077], .007, .005), .012); }
      d = weich(d, glied(x, y, z, [-.018, .087, .086], [.018, .087, .086], .0065, .0065), .008); return Math.max(d, -glied(x, y, z, [-.022, .0855, .096], [.022, .0855, .096], .002, .002)); }, [-.11, -.08, -.12], [.11, .28, .15], .0095);
    o.stil({ f: edda ? '#67645f' : '#2a1c14', tafel: 0, rau: .7, met: 0 }); const s2 = wuerfeln(edda ? 5 : 9), str = (x, y, z) => .0012 * Math.sin(Math.atan2(x, z + .02) * 46 + y * 30) + .0008 * Math.sin(Math.atan2(x, z) * 97); void s2;
    o.sdf((x, y, z) => { let d = kugel(x, y, z, [0, .176, -.010], [.082, .097, .096]); d = Math.max(d, (z - .052) - (y - .20) * .9, .085 - y + Math.max(0, z) * 1.3); d = weich(d, edda ? kugel(x, y, z, [0, .195, -.108], [.036, .036, .032]) : glied(x, y, z, [0, .20, -.095], [0, .195, -.115], .024, .026), .018); if (!edda) d = weich(d, weich(glied(x, y, z, [0, .19, -.125], [.01, .06, -.135], .027, .024), glied(x, y, z, [.01, .06, -.135], [.022, -.06, -.115], .024, .009), .02), .012); return d + str(x, y, z); }, [-.11, -.09, -.17], [.11, .29, .13], .0088);
    this.kopf.add(o.netz(stoff)); g.add(this.kopf);
    // Arme
    this.arme = [1, -1].map(s => {
      const a = { s, schulter: new T.Vector3(s * .175, B[1] + .085, B[2] + .012), ober: new T.Group(), unter: new T.Group(), hand: new T.Group() }, u = new Bau(), v = new Bau(), w = new Bau();
      u.stil({ f: anzug, tafel: 0, rau: .92, met: 0 }); u.sdf((x, y, z) => glied(x, y, z, [0, 0, 0], [0, -ARM, 0], .062, .049) + falten(x, y, z, 7), [-.09, -ARM - .08, -.09], [.09, .09, .09], .0165);
      v.stil({ f: anzug, tafel: 0, rau: .92, met: 0 }); v.sdf((x, y, z) => Math.max(glied(x, y, z, [0, 0, 0], [0, -UNTER + .015, 0], .049, .038) + falten(x, y, z, 2), -UNTER + .02 - y), [-.08, -UNTER - .04, -.08], [.08, .08, .08], .0155); v.stil({ f: edda ? '#4d5348' : '#2c3d49', tafel: 0, rau: .9 }); v.bei(0, -UNTER + .012, 0, 0, 0, 0, q => q.dreh([[0, .005], [.034, 0], [.041, .004], [.042, .03], [.038, .034]], 18));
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
const weichK = d => d, UNTEN = new T.Vector3(0, -1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3();
