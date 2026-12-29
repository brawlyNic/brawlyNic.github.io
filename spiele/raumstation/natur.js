// Oberflächen von Nyx IV: Fels, Schnee, Eis, Ruß und Geflecht in einem Stoff, gemischt nach den Anteilen je Ecke (werkzeug/raumstation/gelaende.py).
import * as T from './three.min.js';
import { allgemein, LICHT_STATION } from './material.js';

/** glitzer: Schneekristalle im Licht, leuchten: Farbe des lebenden Geflechts (Anteil 4), puls: 0 bis 1, schmelz: [x, y, z, Radius] eines Lochs, das gerade ins Eis brennt */
export const natur = { glitzer: { value: 1 }, leuchten: { value: new T.Vector3(0, 0, 0) }, puls: { value: 1 }, schmelz: { value: new T.Vector4(0, 0, 0, 0) }, glueht: { value: 0 } };

/** offen: Licht der offenen Welt ({ licht, uniforms, rund } aus eiswelt/), dann ohne Lightmap und mit Krümmung */
export function naturMaterial(b, leicht, offen = null) {
  const m = new T.MeshStandardMaterial(); if (leicht) m.defines.LEICHT = 1; if (offen) m.defines.RUND = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, allgemein, natur, { fels: { value: b.fels }, schnee: { value: b.schnee }, eis: { value: b.eis } }, offen?.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `${offen ? '' : 'attribute vec2 lm; attribute vec4 eig;'} attribute vec4 farbe; varying vec2 vLm; varying vec4 vAnteil; varying vec3 vOrt, vNw;
#include <common>`).replace('#include <uv_vertex>', `${offen ? `vLm = vec2(0.); mat4 wm = modelMatrix;
#ifdef USE_INSTANCING
wm = wm * instanceMatrix;
#endif
vOrt = (wm * vec4(position, 1.)).xyz; vNw = normalize(mat3(wm) * normal);` : 'vLm = lm; vOrt = (modelMatrix * vec4(position, 1.)).xyz; vNw = mat3(modelMatrix) * normal;'} vAnteil = farbe;
#include <uv_vertex>`);
    const f = (a, t) => { s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, t); };
    f('common', `uniform sampler2D licht0, licht1, fels, schnee, eis; uniform vec2 lichtMax; uniform float flackern, spiegel, strom, glitzer, puls, zeit, draussen, grau; uniform vec3 sondenOrt, spiegelMin, spiegelMax, leitlicht, leuchten, ton;
uniform vec4 schmelz; uniform float glueht; ${offen ? 'uniform vec3 himmelslicht, bodenlicht;' : ''} varying vec2 vLm; varying vec4 vAnteil; varying vec3 vOrt, vNw; vec3 nWelt; vec4 w; float schmelzRand, bankSchnee = 0.;
float hz(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
vec3 raumSpiegel(vec3 r){ return r; }
#include <common>`);
    f('map_fragment', `
schmelzRand = 9.; if (schmelz.w > 0. && vAnteil.y > .5) { schmelzRand = distance(vOrt, schmelz.xyz) - schmelz.w - (texture2D(eis, vOrt.xy * .35 + vOrt.z * .2).b - .4) * .5; if (schmelzRand < 0.) discard; }
{ vec3 N = normalize(vNw), an = abs(N), q = an * an; q *= q; q /= q.x + q.y + q.z; vec3 P = vOrt * .27, n = N; float fh;
#ifdef LEICHT
  // Handy: nur die stärkste Richtung
  vec3 t; if (q.y > q.x && q.y > q.z) { t = texture2D(fels, P.xz).rgb; n += vec3(t.r - .5, 0., t.g - .5) * 1.8; } else if (q.x > q.z) { t = texture2D(fels, P.zy).rgb; n += vec3(0., t.g - .5, t.r - .5) * 1.8; } else { t = texture2D(fels, P.xy).rgb; n += vec3(t.r - .5, t.g - .5, 0.) * 1.8; } fh = t.b;
#else
  vec3 a = texture2D(fels, P.zy).rgb, b = texture2D(fels, P.xz).rgb, c = texture2D(fels, P.xy).rgb; fh = dot(q, vec3(a.b, b.b, c.b));
  n += (vec3(0., a.g - .5, a.r - .5) * q.x + vec3(b.r - .5, 0., b.g - .5) * q.y + vec3(c.r - .5, c.g - .5, 0.) * q.z) * 2.2;
#endif
${offen ? `  { // Berge aus der Ferne: grobe Klüfte und waagrechte Bänke, auf denen Schnee liegen bleibt
    vec3 Q = vOrt * .037, g; vec3 d; if (q.x > q.z) { g = texture2D(fels, Q.zy * vec2(1., .7)).rgb; d = vec3(0., g.g - .5, g.r - .5); } else { g = texture2D(fels, Q.xy * vec2(1., .7)).rgb; d = vec3(g.r - .5, g.g - .5, 0.); }
    float steil = 1. - smoothstep(.62, .86, an.y), bank = vOrt.y * .42 + (g.b - .5) * 2.6, z = abs(fract(bank) - .5) * 2.; n += d * 3.2 * steil; n.y += (smoothstep(.25, .0, z) - smoothstep(.75, 1., z)) * .55 * steil; fh = mix(fh, fh * .45 + g.b * .75 - .12, steil); bankSchnee = steil * smoothstep(.72, .96, z) * smoothstep(.35, .6, g.b + .15) * smoothstep(.22, .5, an.y) * smoothstep(.30, .58, texture2D(schnee, vOrt.xz * .0061 + vOrt.y * .0043).b); }` : ''}
  vec3 gr = texture2D(schnee, vOrt.xz * .041 + vOrt.y * .03).rgb, sn = texture2D(schnee, vOrt.xz * .31 + gr.rg * .1).rgb;
  float dicht = 1. - smoothstep(16., 50., distance(vOrt, cameraPosition)) * .6;
  // Schnee liegt zuerst in den Fugen, Eis setzt sich mit klarer Kante ab
  w.x = smoothstep(.40, .60, vAnteil.x + bankSchnee * .9 + (.5 - fh) * .75 + (gr.b - .5) * .4); w.y = smoothstep(.38, .62, vAnteil.y + (gr.b - .5) * .5 + (fh - .5) * .2); w.z = clamp(vAnteil.z * (.6 + .9 * gr.b + .4 * fh), 0., 1.); w.w = smoothstep(.35, .65, vAnteil.w + (fh - .5) * .8);
  vec3 col = vec3(.085, .088, .096) * (.35 + 1.35 * fh) * mix(vec3(1.), vec3(1.16, 1., .84), gr.b); float rau = .82 - .22 * fh;
  if (w.y > .004) {          // Eis: Risse liegen in der Tiefe
    vec2 u = an.y > .6 ? vOrt.xz : an.x > an.z ? vOrt.zy : vOrt.xy; vec3 v = normalize(cameraPosition - vOrt); vec2 vt = an.y > .6 ? v.xz : an.x > an.z ? v.zy : v.xy; float vn = max(dot(v, N), .25);
    vec3 e = texture2D(eis, u * .17).rgb; float t1 = texture2D(eis, u * .17 - vt / vn * .022).b, t2 = texture2D(eis, u * .11 + .4 - vt / vn * .05).b;
    vec3 tief = mix(vec3(.045, .17, .25), vec3(.24, .46, .56), clamp(.35 * gr.b + .45 * t2 + .35 * pow(1. - vn, 2.), 0., 1.)); tief = mix(tief, vec3(.62, .76, .84), clamp(e.b * .55 + t1 * .5, 0., 1.));
    vec3 ne = N; ne += an.y > .6 ? vec3(e.r - .5, 0., e.g - .5) : an.x > an.z ? vec3(0., e.g - .5, e.r - .5) : vec3(e.r - .5, e.g - .5, 0.);
    col = mix(col, tief, w.y); n = mix(n, ne, w.y); rau = mix(rau, .16 + .3 * e.b, w.y);
  }
  float s = w.x; vec3 ns = N + vec3(sn.r - .5, 0., sn.g - .5) * 1.5 * dicht + vec3(gr.r - .5, 0., gr.g - .5) * .9;
${offen ? `
  { // Windgangeln: der Wind fräst lange, flache Rippen in den Schnee
    vec2 q = vec2(vOrt.x * .86 + vOrt.z * .51, vOrt.z * .86 - vOrt.x * .51); vec3 g1 = texture2D(schnee, q * vec2(.012, .075) + gr.rg * .05).rgb, g2 = texture2D(schnee, q * vec2(.045, .26) + g1.rg * .06).rgb; float fern = 1. - smoothstep(60., 420., distance(vOrt, cameraPosition));
    ns += vec3(.51, 0., -.86) * ((g1.g - .5) * 1.5 + (g2.g - .5) * 1.3 * dicht) * (.35 + .65 * fern); gr.b = clamp(gr.b + (g1.b - .5) * .9, 0., 1.); }` : ''}
  col = mix(col, vec3(.62, .68, .74) * (.86 + .28 * sn.b) * (.92 + .16 * gr.b)${offen ? ' * mix(vec3(.80, .90, 1.02), vec3(1.), smoothstep(.2, .7, gr.b))' : ''}, s); n = mix(n, ns, s); rau = mix(rau, .78, s);
  col = mix(col, vec3(.018, .017, .016), w.z * .94); rau = mix(rau, .72, w.z);
  col = mix(col, vec3(.030, .018, .026) * (.6 + fh), w.w); rau = mix(rau, .22, w.w);
  if (schmelzRand < 1.) rau = mix(.05, rau, schmelzRand); nWelt = normalize(n); diffuseColor.rgb = col; diffuseColor.a = rau; }`);
    f('roughnessmap_fragment', 'float roughnessFactor = diffuseColor.a; diffuseColor.a = 1.;'); f('metalnessmap_fragment', 'float metalnessFactor = 0.;');
    f('normal_fragment_maps', 'normal = normalize((viewMatrix * vec4(nWelt, 0.)).xyz);');
    f('emissivemap_fragment', `{ float ader = w.w * smoothstep(.55, .95, texture2D(eis, vOrt.xz * .23 + vOrt.y * .19).b + .25 * vAnteil.w); totalEmissiveRadiance = leuchten * ader * (.45 + .55 * sin(zeit * 1.1 - length(vOrt.xz) * .35)) * puls; totalEmissiveRadiance += vec3(3.2, 1.1, .25) * exp(-schmelzRand * 5.) * glueht; }`);
    f('lights_fragment_maps', (offen ? offen.licht : LICHT_STATION) + `
{ float ab = distance(vOrt, cameraPosition), nah = (1. - smoothstep(1.5, 9., ab)) * w.x * (1. - w.z);      // Kristalle blitzen auf, je nach Blickwinkel
  if (nah > .01) { vec3 z = floor(vOrt * 130.); float k = hz(z), g = hz(z + floor((geometryViewDir.x + geometryViewDir.y * 1.7) * 14. + k * 9.)); totalEmissiveRadiance += (irradiance * .3183 + reflectedLight.directDiffuse) * step(.9986, g) * nah * 3. * glitzer; } }`);
  };
  m.customProgramCacheKey = () => 'natur' + (leicht ? 1 : 0) + (offen ? 'offen' : ''); return m;
}
