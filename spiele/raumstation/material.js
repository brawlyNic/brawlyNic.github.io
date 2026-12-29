// Oberflächen der Station: vorberechnetes Licht (Lightmaps) + Spiegelungen aus einer Umgebungsaufnahme + Abnutzung.
import * as T from './three.min.js';

export const allgemein = {
  licht0: { value: null }, licht1: { value: null }, lichtMax: { value: new T.Vector2(12, 6) },
  flackern: { value: 1 }, punkt: { value: 800 }, zeit: { value: 0 }, spiegel: { value: 1 },
  strom: { value: 1 },                                   // dimmt Grundlicht, Leuchten und Bildschirme (0 bis 1)
  abnutzung: { value: 1 },                               // Schmutz und abgeplatzter Lack (1 = Station, kleiner = gepflegt), setzt der Raum
  // Freies Gelände: Tageslicht (Lichtgruppe 0) hängt nicht am Strom, ton und grau färben es für Nacht und Sturm um
  draussen: { value: 0 }, ton: { value: new T.Vector3(1, 1, 1) }, grau: { value: 0 },
  schnee: { value: 0 },                                  // Schnee auf allem, was nach oben zeigt (0 = drinnen)
  // je Raum aus raum.bin: Aufnahmeort der Spiegelung, Quader der Wände, Richtung zum Hauptlicht
  sondenOrt: { value: new T.Vector3() }, spiegelMin: { value: new T.Vector3() }, spiegelMax: { value: new T.Vector3() }, leitlicht: { value: new T.Vector3(0, 1, 0) },
};

const VERTEX_KOPF = `
attribute vec2 lm;
#ifdef KLEBER
attribute vec2 auv;
varying vec2 vAuv;
#else
attribute vec2 duv; attribute vec4 farbe;
varying vec2 vDuv; varying vec4 vFarbe;
#endif
attribute vec4 eig;
varying vec2 vLm; varying vec4 vEig; varying vec3 vOrt; varying vec3 vNw;
#include <common>`;
const VERTEX = `
vLm = lm; vEig = eig;
#ifdef KLEBER
vAuv = auv;
#else
vDuv = duv * KACHEL; vFarbe = vec4(pow(farbe.rgb, vec3(2.2)), farbe.a);
#endif
vOrt = (modelMatrix * vec4(position, 1.)).xyz; vNw = mat3(modelMatrix) * normal;
#include <uv_vertex>`;

const FRAGMENT_KOPF = `
uniform sampler2D licht0, licht1; uniform vec2 lichtMax; uniform float flackern, spiegel, strom, abnutzung, schnee, draussen, grau; uniform vec3 sondenOrt, spiegelMin, spiegelMax, leitlicht, ton;
#ifdef KLEBER
uniform sampler2D tafel; varying vec2 vAuv;
#else
uniform sampler2D detailN, detailM; varying vec2 vDuv; varying vec4 vFarbe;
#endif
varying vec2 vLm; varying vec4 vEig; varying vec3 vOrt; varying vec3 vNw;
vec3 detail, muster; float abrieb, schmutz;
// Spiegelrichtung so verbiegen, dass die Aufnahme zu den Wänden des Raums passt
vec3 raumSpiegel(vec3 r) {
  vec3 a = (spiegelMax - vOrt) / r, b = (spiegelMin - vOrt) / r, m = max(a, b);
  float t = max(min(min(m.x, m.y), m.z), 0.);
  return vOrt + r * t - sondenOrt;
}
#include <common>`;

/** Vorberechnetes Licht und Spiegelung, auch für natur.js */
export const LICHT_STATION = `
vec3 l0 = texture2D(licht0, vLm).rgb, l1 = texture2D(licht1, vLm).rgb;
vec3 vor = l0 * l0 * l0 * lichtMax.x; vor = mix(vor, vec3(dot(vor, vec3(.3, .5, .2))), grau) * ton * mix(strom, 1., draussen) + l1 * l1 * l1 * lichtMax.y * flackern * strom;
vec3 nw = inverseTransformDirection(normal, viewMatrix);
// Lightmaps kennen die feinen Oberflächen nicht: Helligkeit nach der Hauptlichtrichtung nachformen
vor *= clamp(1. + 1.5 * dot(nw - normalize(vNw), leitlicht), .35, 1.9);
irradiance += vor * PI;
#if defined(ENVMAP_TYPE_PMREM) && defined(RE_IndirectSpecular)
{ vec3 r = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
  float hell = dot(vor, vec3(.3, .5, .2));
  r = normalize(mix(raumSpiegel(r), nw, material.roughness * material.roughness * .5));
  radiance += textureLod(envMap, envMapRotation * r, roughnessToMip(material.roughness)).rgb * spiegel * mix(.12, 1., smoothstep(0., .22, hell)); }
#endif`;

function einbauen(m, eigene, kleber, offen) {
  if (offen) m.defines = { ...m.defines, RUND: 1 };
  if (kleber) m.defines = { ...m.defines, KLEBER: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, allgemein, eigene, offen?.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', VERTEX_KOPF).replace('#include <uv_vertex>', VERTEX);
    const f = (a, b) => { s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, b); };
    f('common', offen ? FRAGMENT_KOPF.replace('#include <common>', 'uniform vec3 himmelslicht, bodenlicht; uniform float lampen;\n#include <common>') : FRAGMENT_KOPF);
    f('map_fragment', kleber ? `
vec4 bild = texture2D(tafel, vAuv);
diffuseColor = vec4(pow(bild.rgb, vec3(2.2)), bild.a * vEig.r); abrieb = 0.; schmutz = 0.;` : `
detail = texture2D(detailN, vDuv).rgb; muster = texture2D(detailM, vDuv).rgb;
vec3 grob = texture2D(detailM, vDuv * .23 + .37).rgb;
float kante = vFarbe.a;
abrieb = vEig.g > .5 ? 0. : smoothstep(.70, .80, muster.g * .55 + grob.g * .25 + kante * .36);
schmutz = clamp(muster.b * .55 + grob.b * .75 - .28 + .35 * (1. - smoothstep(0., 1.1, vOrt.y)), 0., 1.) * abnutzung;
vec3 lack = vFarbe.rgb * mix(1.12, muster.r * 1.5 + .25, .3 + .7 * abnutzung) * mix(1., grob.r * 2., .35 * abnutzung);
lack = mix(lack, lack * vec3(.40, .36, .31), schmutz * .7);
abrieb *= smoothstep(0., .8, abnutzung);
diffuseColor.rgb = mix(lack, vec3(.42, .43, .43) * (.6 + .7 * muster.r), abrieb);
float weiss = schnee > 0. && fract(vEig.a * 2.55 + .05) < .3 ? smoothstep(.38, .62, normalize(vNw).y * schnee + (texture2D(detailM, vOrt.xz * .13 + .2).g - .5) * .8 + (grob.g - .5) * .16) : 0.;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .68, .74), weiss);`);
    f('roughnessmap_fragment', kleber ? 'float roughnessFactor = .55;' :
      'float roughnessFactor = clamp(vEig.r + (detail.b - .5) * .9 + schmutz * .22 - .06, .06, 1.); roughnessFactor = mix(mix(roughnessFactor, .34, abrieb), .8, weiss);');
    f('metalnessmap_fragment', kleber ? 'float metalnessFactor = 0.;' : 'float metalnessFactor = mix(vEig.g, .9, abrieb) * (1. - schmutz * .35) * (1. - weiss);');
    if (!kleber) f('normal_fragment_maps', `
{ vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition); vec2 d1 = dFdx(vDuv), d2 = dFdy(vDuv);
  vec3 a = cross(dp2, normal), b = cross(normal, dp1);
  vec3 t = a * d1.x + b * d2.x, bt = a * d1.y + b * d2.y; float g = max(dot(t, t), dot(bt, bt));
  if (g > 0.) { g = inversesqrt(g); vec2 n = (detail.rg * 2. - 1.) * STAERKE;
    normal = normalize(normal * sqrt(max(1. - dot(n, n), .05)) + t * g * n.x + bt * g * n.y); } }`);
    f('emissivemap_fragment', kleber ? '' : `
{ float e = vEig.b * vEig.b * 32.; float gr = vEig.a * 2.55;
  if (gr > .5 && gr < 1.5) e *= flackern; if (gr < 1.5) e *= strom;
  totalEmissiveRadiance = vFarbe.rgb * e; if (e > .01) { diffuseColor.rgb *= .2; metalnessFactor = 0.; } }`);
    f('lights_fragment_maps', offen ? offen.licht : LICHT_STATION);
  };
  m.customProgramCacheKey = () => (kleber ? 'kleber' : 'station') + (offen ? 'offen' : '') + JSON.stringify(m.defines);
  return m;
}

/** offen: Licht der offenen Welt samt eigener Lightmap (eiswelt/bauten.js) */
export function stationMaterial(n, mu, staerke = 1, offen) {
  const m = new T.MeshStandardMaterial();
  m.defines.STAERKE = staerke.toFixed(2);
  return einbauen(m, { detailN: { value: n }, detailM: { value: mu } }, false, offen);
}
export function kleberMaterial(tafel, offen) {
  const u = { tafel: { value: tafel } }, m = einbauen(new T.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), u, true, offen);
  m.userData.tafel = u.tafel; return m;
}

/** Blätter: Licht je Ecke, Umriss aus der Form (breit, Farn, Halm, Blüte, kraus), leichtes Wiegen, Licht scheint durch */
export function blattMaterial() {
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .55 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { zeit: allgemein.zeit, strom: allgemein.strom, spiegel: allgemein.spiegel });
    s.vertexShader = s.vertexShader.replace('#include <common>', `attribute vec4 licht, farbe, form; uniform float zeit; varying vec3 vL, vC; varying vec3 vF; varying float vG;
#include <common>`).replace('#include <begin_vertex>', `vec3 transformed = position; vL = licht.rgb * licht.rgb * licht.rgb * 8.; vC = pow(farbe.rgb, vec3(2.2)); vG = farbe.a; vF = vec3(form.xy, floor(form.z * 255. / 40. + .5));
{ vec3 o = (modelMatrix * vec4(position, 1.)).xyz; float w = licht.a / modelMatrix[0][0]; transformed += w * vec3(sin(zeit * .9 + o.x * 1.7 + o.z) * .05, sin(zeit * 1.3 + o.z * 2.) * .03, cos(zeit * .8 + o.z * 1.9) * .05); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec3 vL, vC, vF; varying float vG; uniform float strom, spiegel;
#include <common>`).replace('#include <map_fragment>', `
{ float x = abs(vF.x * 2. - 1.), v = vF.y, a = vF.z, w; vec3 c = vC;
  if (a < .5) { w = pow(max(sin(3.1416 * pow(v, .72)), 0.), .75); }
  else if (a < 1.5) { w = (1. - v * .92) * smoothstep(0., .12, v); float k = fract(v * 15. - x * 1.3); if (x > .07 && abs(k - .5) > .36 - x * .12) discard; c *= .82 + .3 * smoothstep(.5, .1, abs(k - .5)); }
  else if (a < 2.5) w = pow(1. - v, .55);
  else if (a < 3.5) w = pow(v, .55) * sqrt(max(1. - pow(v, 7.), 0.)) + .08;
  else w = pow(max(sin(3.1416 * pow(v, .6)), 0.), .6) * (.86 + .14 * sin(v * 43. + vF.x * 9.));
  if (x > w) discard;
  float rippe = smoothstep(.05, .0, x), ader = a < .5 || a > 3.5 ? smoothstep(.12, .0, abs(fract(v * 7. - x * 1.6) - .5)) * (1. - x) : 0.;
  c *= .78 + .34 * x + .25 * v; c = mix(c, c * 1.7 + .02, rippe * .5 + ader * .22); c *= 1. - .35 * smoothstep(w - .16, w, x) * step(a, .5);
  if (a > 2.5 && a < 3.5) c = mix(c * vec3(.75, .45, .6), c, smoothstep(.0, .5, v));
  diffuseColor.rgb = c; }`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vC * vG * vG * 6. * (.3 + vF.y);')
      .replace('#include <lights_fragment_maps>', `irradiance += vL * strom * PI;
#if defined(ENVMAP_TYPE_PMREM) && defined(RE_IndirectSpecular)
{ vec3 r = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix); radiance += textureLod(envMap, envMapRotation * r, roughnessToMip(.6)).rgb * spiegel * mix(.05, .6, smoothstep(0., .4, dot(vL, vec3(.33)))); }
#endif`);
  };
  m.customProgramCacheKey = () => 'blatt'; return m;
}

export function schirmMaterial(tafel) {
  const m = new T.ShaderMaterial({
    uniforms: { tafel: { value: tafel }, zeit: allgemein.zeit, strom: allgemein.strom },
    vertexShader: `attribute vec2 auv; attribute vec4 eig; varying vec2 vU; varying vec4 vE; varying vec3 vN, vV;
      void main(){ vU = auv; vE = eig * 255.; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform sampler2D tafel; uniform float zeit, strom; varying vec2 vU; varying vec4 vE; varying vec3 vN, vV;
      float z(float n){ return fract(sin(n * 91.7) * 4375.5); }
      void main(){
        float id = floor(vE.x / 20. + .5), t = zeit + id * 3.7, y = vU.y * 1024.;
        vec2 u = vU; bool rausch = id > 5.5 && id < 6.5;
        float stoer = step(.965, z(floor(t * 7.) + id)) * step(.4, z(floor(y / 11.) + floor(t * 20.)));
        u.x += stoer * .012 * (z(floor(y / 11.)) - .5);
        vec3 c = texture2D(tafel, u).rgb;
        if (rausch) { float k = z(dot(floor(vU * 512.), vec2(1., 57.3)) * .013 + floor(t * 18.)); c *= .35 + 1.3 * k; }
        c = pow(c, vec3(2.2));
        float nah = clamp(1. - fwidth(y) * .9, 0., 1.);
        c *= 1. - nah * .35 * (.5 + .5 * cos(y * 3.14159));
        c *= .93 + .07 * sin(y * .02 - t * 2.4) + .03 * sin(t * 47.);
        if (id > 1.5 && id < 2.5) c *= .55 + .6 * smoothstep(-.3, .5, sin(zeit * 3.2));
        float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 3.);
        gl_FragColor = vec4(c * 1.9 * vE.z / 127. * strom + vec3(.004, .009, .012) + f * vec3(.03, .045, .06), 1.); }`,
  });
  m.userData.tafel = m.uniforms.tafel; return m;
}
