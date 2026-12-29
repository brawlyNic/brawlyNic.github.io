// Licht der offenen Welt: echte Sonne mit Schatten statt vorberechnetem Licht, Tageszeit nach Längengrad und die Krümmung am Horizont.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { UMFANG } from './orte.js';

/** Ab FLACH Metern sinkt der Boden wie auf einer Kugel mit diesem Umfang ab. Davor bleibt alles eben, damit Schüsse dort treffen, wo man hinzielt */
export const FLACH = 120, KRUEMMUNG = Math.PI / UMFANG;
export const absinken = d => d > FLACH ? (d - FLACH) ** 2 * KRUEMMUNG : 0;
export const RUND = `{ float kd = max(0., distance(${'RUNDORT'}.xz, cameraPosition.xz) - ${FLACH.toFixed(1)}); mvPosition.xyz -= (viewMatrix * vec4(0., kd * kd * ${KRUEMMUNG.toFixed(9)}, 0., 0.)).xyz; }`;
// Gilt für jedes three.js-Material mit defines.RUND (Fahrzeuge, Tiere, alles aus spiel.beleuchte)
if (!T.ShaderChunk.project_vertex.includes('RUND')) T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', `#ifdef RUND
  vec4 rundOrt = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
  rundOrt = instanceMatrix * rundOrt;
  #endif
  rundOrt = modelMatrix * rundOrt; ${RUND.replace('RUNDORT', 'rundOrt')}
#endif
gl_Position = projectionMatrix * mvPosition;`);

export const offen = { himmelslicht: { value: new T.Vector3(.2, .27, .36) }, bodenlicht: { value: new T.Vector3(.2, .22, .25) }, lampen: { value: 1 } };
/** Statt LICHT_STATION: Himmel von oben, Schnee von unten. ao: Ausdruck mit der Umgebungsverdeckung, extra: Lampenlicht */
export const lichtOffen = (ao, extra = '') => `
vec3 nw = inverseTransformDirection(normal, viewMatrix); float ao = ${ao};
vec3 vor = mix(bodenlicht, himmelslicht, clamp(nw.y * .5 + .5, 0., 1.)) * ao ${extra};
irradiance += vor * PI;
#if defined(ENVMAP_TYPE_PMREM) && defined(RE_IndirectSpecular)
{ vec3 r = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); r = normalize(mix(r, nw, material.roughness * material.roughness * .5));
  radiance += textureLod(envMap, envMapRotation * r, roughnessToMip(material.roughness)).rgb * spiegel * ao; }
#endif`;

// ---------- Tageszeit ----------
/** Ein Tag dauert so viele Minuten. Wer den Planeten umrundet, gewinnt oder verliert dabei einen ganzen Tag */
export const TAG = 48;
const F = (...a) => a.flat();
//            Höhe   Sonne            Zenit              Horizont          Glut             Wolken             Sterne Polar  Belichtung
const STUFEN = [
  [-.30, F([0, 0, 0], [.004, .008, .020], [.020, .032, .048], [0, 0, 0], [.010, .014, .020], 1, .42, 2.5)],
  [-.12, F([.10, .05, .05], [.008, .016, .042], [.050, .060, .090], [.10, .05, .05], [.024, .026, .040], .9, .28, 2.45)],
  [.00, F([1.1, .42, .20], [.022, .042, .10], [.17, .17, .21], [.62, .26, .12], [.085, .080, .10], .5, .08, 2.2)],
  [.12, F([2.7, 1.42, .74], [.036, .080, .17], [.28, .32, .39], [.62, .30, .15], [.17, .18, .21], .25, 0, 1.75)],
  [.32, F([2.9, 2.2, 1.6], [.050, .125, .25], [.30, .39, .49], [.30, .21, .13], [.24, .27, .31], .05, 0, 1.55)],
  [.80, F([2.9, 2.5, 2.1], [.055, .145, .29], [.32, .42, .54], [.14, .12, .10], [.28, .31, .35], 0, 0, 1.4)],
];
export function tageslicht(anteil, sturm = 0) {
  const w = (anteil - .25) * Math.PI * 2, hoch = Math.sin(w) * .50 + .13, r = new T.Vector3(Math.cos(w), hoch, -.42).normalize(), e = r.y;
  let i = 0; while (i < STUFEN.length - 2 && e > STUFEN[i + 1][0]) i++; const [a, A] = STUFEN[i], [b, B] = STUFEN[i + 1], k = Math.max(0, Math.min(1, (e - a) / (b - a))), v = A.map((x, n) => x + (B[n] - x) * k), d3 = n => new T.Vector3(v[n], v[n + 1], v[n + 2]);
  const l = { richtung: r, sonne: d3(0), zenit: d3(3), horizont: d3(6), glut: d3(9), wolken: d3(12), sterne: v[15], polar: v[16], belichtung: v[17], nacht: 1 - Math.max(0, Math.min(1, (e + .15) / .25)) };
  if (sturm > 0) { const g = (x, f) => { const m = (x.x + x.y + x.z) / 3 * f; return x.lerp(new T.Vector3(m * .96, m, m * 1.05), sturm * .85); }; l.sonne.multiplyScalar(1 - sturm * .93); g(l.horizont, .72); l.zenit.lerp(l.horizont.clone().multiplyScalar(.7), sturm); l.glut.multiplyScalar(1 - sturm); l.wolken.lerp(l.horizont.clone().multiplyScalar(.6), sturm); l.sterne *= 1 - sturm; l.polar *= 1 - sturm * .9; }
  return l;
}
export { allgemein };
