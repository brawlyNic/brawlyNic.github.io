// Außenwelt der Zwischenszenen, in Metern: Nyx IV, die Station Erebos, das Bergungsschiff Lumen und sein Cockpit.
import * as T from '../three.min.js';
import { weltall } from '../effekte.js';
import { allgemein } from '../material.js';
import { Bau, wuerfeln } from './bau.js';

export const SONNE_AUSSEN = new T.Vector3(-.62, .5, .42).normalize();      // wie in weltall()
const RAUSCH = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wert(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`;

export const licht = {
  sonne: { value: SONNE_AUSSEN }, sonneFarbe: { value: new T.Color(3.1, 2.8, 2.45) }, planetRichtung: { value: new T.Vector3(-.25, -.25, -.93).normalize() }, planetFarbe: { value: new T.Color(.05, .10, .15) },
  schattenBild: { value: null }, schattenVon: { value: new T.Matrix4() }, schattenAn: { value: 0 }, schattenPx: { value: 1 / 2048 }, schattenWeg: { value: .1 },
  lampe: { value: new Float32Array(16) }, lampeFarbe: { value: Array.from({ length: 4 }, () => new T.Color(0, 0, 0)) }, zeit: allgemein.zeit, glut: { value: 1 }, hitze: { value: new T.Vector3() },      // Flugrichtung mal Stärke: Glühen beim Eintritt in die Atmosphäre
};
// Lackierte Hülle: Plattenstöße in zwei Größen, Laufspuren, Brandspuren, Sonne mit Schatten, Planetenschein und bis zu vier Lampen
export const huellenstoff = (o = {}) => new T.ShaderMaterial({
  uniforms: licht, side: o.side ?? 0,
  vertexShader: `attribute vec2 tuv; attribute vec4 farbe, eig; varying vec2 vT; varying vec4 vF, vE; varying vec3 vN, vP;
    void main(){ vT = tuv; vF = farbe; vE = eig; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `uniform vec3 sonne, sonneFarbe, planetRichtung, planetFarbe; uniform highp sampler2D schattenBild; uniform mat4 schattenVon; uniform vec3 hitze; uniform float schattenAn, schattenPx, schattenWeg, zeit, glut; uniform vec4 lampe[4]; uniform vec3 lampeFarbe[4];
    varying vec2 vT; varying vec4 vF, vE; varying vec3 vN, vP; ${RAUSCH}
    float strich(float d, float w, float b){ return 1. - smoothstep(w, w + b, d); }
    float schatten(vec3 p){ if (schattenAn < .5) return 1.; vec4 q = schattenVon * vec4(p, 1.); vec3 s = q.xyz * .5 + .5; if (any(lessThan(s, vec3(0.))) || any(greaterThan(s, vec3(1.)))) return 1.;
      float a = 0., w = h21(gl_FragCoord.xy) * 6.283; for (float i = 0.; i < 8.; i++) { float r = sqrt((i + .5) / 8.) * 1.9; vec2 o = vec2(cos(w + i * 2.4), sin(w + i * 2.4)) * r * schattenPx; a += step(s.z, texture2D(schattenBild, s.xy + o).r); } return a / 8.; }
    vec3 schein(vec3 alb, float rau, float met, vec3 n, vec3 v, vec3 l, vec3 c){ float nl = max(dot(n, l), 0.); if (nl <= 0.) return vec3(0.); vec3 h = normalize(l + v); float nh = max(dot(n, h), 0.), a = rau * rau, a2 = a * a, d = nh * nh * (a2 - 1.) + 1.;
      float D = a2 / (3.14159 * d * d), k = a * .5 + .05, nv = max(dot(n, v), .05), G = .25 / ((nl * (1. - k) + k) * (nv * (1. - k) + k)); vec3 F0 = mix(vec3(.04), alb, met); vec3 F = F0 + (1. - F0) * pow(1. - max(dot(h, v), 0.), 5.);
      return (alb * (1. - met) * .3183 + min(D * G, 30.) * F) * c * nl; }
    void main(){
      if (vF.a > 0. && vE.w <= 0.) { float e = vF.a; if (vE.z > 0.) e *= vE.z < .5 ? pow(max(sin(zeit * 2.6 + vE.z * 40.), 0.), 12.) : step(.42, wert(vec2(zeit * 11., vE.z * 91.))) * (.4 + .6 * wert(vec2(zeit * 3., vE.z * 7.))); gl_FragColor = vec4(vF.rgb * e, 1.); return; }
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (!gl_FrontFacing) n = -n;
      float met = vE.y, rau = vE.x, sch = vE.z; vec3 alb = vF.rgb; float px = max(length(fwidth(vT)), 1e-4);
      if (vE.w > 0.) {
        vec2 u = vT / vE.w, g = u / vec2(3.1, 1.7); float z = floor(g.y); g.x += h21(vec2(z, 3.)) * 7.; vec2 id = vec2(floor(g.x), z), f = fract(g) * vec2(3.1, 1.7);
        float a = h21(id + 2.), fuge = min(min(f.x, 3.1 - f.x), min(f.y, 1.7 - f.y)), p = px / vE.w, kl = 0.;
        if (a > .52) { vec2 t = a > .8 ? vec2(1.033, .85) : vec2(1.55, .5667); vec2 q = fract(f / t) * t, k = floor(f / t); fuge = min(fuge, min(min(q.x, t.x - q.x), min(q.y, t.y - q.y)) + .008); kl = h21(id * 7. + k); }
        float nah = clamp(1. - p * 7., 0., 1.);
        float ton = mix(1., .66 + .5 * h21(id * 3.7 + 1.) + .22 * (kl - .5), .5 + .5 * nah); alb *= ton; rau = clamp(rau + (h21(id + 9.) - .5) * .28 + (kl - .5) * .1, .16, 1.);
        float dreck = wert(vec2(u.x * 5., u.y * .55)) * .6 + wert(u * 1.7) * .4; alb *= mix(1., .5 + .8 * dreck, .55 * nah + .2); rau = clamp(rau + dreck * .15, 0., 1.);
        float s = strich(fuge, .011, p * 1.2) * min(1., .034 / (p + .012)); alb *= 1. - .74 * s; rau = mix(rau, .9, s); alb *= 1. + .4 * strich(abs(fuge - .024), .007, p) * nah; alb = mix(alb, alb * vec3(.55, .5, .44), smoothstep(.62, .95, wert(vec2(u.x * 2.3 + id.x, u.y * .35)) + .25 * strich(fuge, .0, .22)) * .55 * nah);
        vec2 niet = abs(fract(f * 4.) - .5); alb *= 1. - .45 * strich(length(niet), .10, p * 5.) * step(fuge, .16) * step(.06, fuge) * clamp(1. - p * 26., 0., 1.);
      } else { alb *= .75 + .5 * wert(vT * 160.) * wert(vT * 31.); }                 // Gewebe, Gummi
      if (sch > 0.) { float r = wert(vT * .55) * .6 + wert(vT * 2.3) * .4, b = smoothstep(1. - sch, 1.15 - sch * .8, r); alb = mix(alb, vec3(.012, .011, .010), b * .94); rau = mix(rau, .95, b); met *= 1. - b; }
      vec3 c = schein(alb, rau, met, n, v, sonne, sonneFarbe) * (dot(n, sonne) > 0. ? schatten(vP + n * schattenWeg) : 0.);
      c += alb * planetFarbe * (.5 + .5 * dot(n, planetRichtung)) + alb * vec3(.0022, .003, .004); float rand = pow(1. - max(dot(n, v), 0.), 4.); c += planetFarbe * rand * .3 * max(dot(n, planetRichtung) + .3, 0.);
      for (int i = 0; i < 4; i++) { if (lampe[i].w <= 0.) continue; vec3 l = lampe[i].xyz - vP; float d2 = dot(l, l); float ab = pow(clamp(1. - d2 / (lampe[i].w * lampe[i].w), 0., 1.), 2.) / (d2 + .02 * lampe[i].w); c += schein(alb, rau, met, n, v, l * inversesqrt(d2), lampeFarbe[i] * ab); }
      if (sch > .7) { float r = 1. - abs(wert(vT * 1.3 + 3.) * 2. - 1.), q = wert(vT * .4) * wert(vT * 13.); c += vec3(5., .9, .10) * glut * pow(smoothstep(.90, 1., r), 2.) * smoothstep(.22, .5, q) * 1.6 * (sch - .5) * (.6 + .4 * sin(zeit * .9 + vT.x)); }
      float heiss = length(hitze); if (heiss > .001) { float q = max(dot(n, hitze / heiss) + .25, 0.); c += mix(vec3(5., .8, .08), vec3(9., 5., 2.2), clamp(q * heiss - .4, 0., 1.)) * q * q * heiss * (.6 + .6 * wert(vT * .8 + zeit * vec2(3., 1.))); }
      gl_FragColor = vec4(c, 1.); }`,
});

// ---------- Leuchtpunkte (Triebwerke, Positionslichter) und Schwaden ----------
export class Lichter {
  constructor(n = 48) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('licht', new T.BufferAttribute(this.c, 4));
    this.mesh = new T.Points(g, new T.ShaderMaterial({ uniforms: { gr: allgemein.punkt }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 licht; uniform float gr; varying vec3 vC; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_Position.z -= .0004 * gl_Position.w; float s = gr * 2. * abs(licht.a) / max(-v.z, .01); gl_PointSize = clamp(s, 2., 1000.); vC = licht.rgb * min(1., s * s / 4.); if (licht.a == 0.) gl_Position = vec4(9.); }`,
      fragmentShader: `varying vec3 vC; void main(){ vec2 u = gl_PointCoord - .5; float d = length(u) * 2.; float k = pow(max(1. - d, 0.), 3.) * .35 + exp(-d * d * 60.) * 1.6; gl_FragColor = vec4(vC * k, 1.); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  leer() { this.c.fill(0); this.i = 0; }
  an(p, r, g, b, gross) { const i = this.i++; if (i >= this.n) return; this.p.set([p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]], i * 3); this.c.set([r, g, b, gross], i * 4); }
  fertig() { this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.licht.needsUpdate = true; }
}
/** Funken als kurze Leuchtstriche in Flugrichtung, so wie eine Filmkamera sie sieht */
function funkenflug(n) {
  const z = wuerfeln(n * 7 + 6), sa = new Float32Array(n * 16), ecke = new Float32Array(n * 8), ix = []; for (let i = 0; i < n; i++) { const s = [z(), z(), z(), z()]; for (let e = 0; e < 4; e++) { sa.set(s, (i * 4 + e) * 4); ecke.set([e >> 1, e & 1 ? 1 : -1], (i * 4 + e) * 2); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('sa', new T.BufferAttribute(sa, 4)); g.setAttribute('ecke', new T.BufferAttribute(ecke, 2)); g.setIndex(ix);
  const u = { alter: { value: -1 }, gr: allgemein.punkt, richtung: { value: new T.Vector3(0, 0, 1) }, tempo: { value: 6 }, dauer: { value: 3 }, breite: { value: .6 }, gross: { value: 1 }, hell: { value: 1 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 sa; attribute vec2 ecke; uniform float alter, gr, tempo, dauer, breite, gross; uniform vec3 richtung; varying float vA; varying vec2 vE;
      void main(){ float t = alter - sa.w * dauer * .35, leben = .4 + sa.z * sa.z * 1.7, l = t / leben, w = sa.x * 6.283, k = sqrt(sa.y) * breite; vec3 a = normalize(cross(richtung, vec3(.3, .8, .1))), b = cross(richtung, a);
        vec3 v = (richtung + (a * cos(w) + b * sin(w)) * k) * tempo * (.35 + 1.3 * fract(sa.z * 7.)); vec4 p = modelViewMatrix * vec4(position + v * max(t - .05, 0.), 1.), q = modelViewMatrix * vec4(position + v * t, 1.);
        vec3 d = q.xyz - p.xyz; d /= max(length(d), 1e-5); vec3 m = mix(p.xyz, q.xyz, ecke.x), s = cross(d, normalize(m)); float sl = length(s); s = sl > 1e-3 ? s / sl : vec3(1., 0., 0.); float px = max(-m.z, .1) / gr, r = max(.011 * gross * (.6 + .8 * sa.y), px * .9);
        vA = t < 0. || l > 1. || m.z > -.05 ? 0. : (1. - l * l) * min(1., .011 * gross / (px * .5) + .25); vE = ecke; gl_Position = projectionMatrix * vec4(m + s * ecke.y * r + d * (ecke.x * 2. - 1.) * r, 1.); if (vA <= 0.) gl_Position = vec4(9.); }`,
    fragmentShader: 'uniform float hell; varying float vA; varying vec2 vE; void main(){ float q = 1. - vE.y * vE.y; gl_FragColor = vec4(mix(vec3(9., 2.1, .35), vec3(22., 13., 6.), vE.x * vA) * hell * vA * q * q * (.08 + .92 * vE.x * vE.x), 1.); }' }));
  m.frustumCulled = false; m.renderOrder = 6; m.userData = u; return m;
}
// Funken und Gas im Vakuum: geradlinig, nur abhängig vom Alter, damit jede Szene beliebig vor- und zurückspulbar ist
export function wolke(n, art) {
  if (art === 'funken') return funkenflug(n);
  const g = new T.BufferGeometry(), z = wuerfeln(n * 7 + art.length), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = z();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('sa', new T.BufferAttribute(a, 4));
  const u = { alter: { value: -1 }, gr: allgemein.punkt, richtung: { value: new T.Vector3(0, 0, 1) }, tempo: { value: 6 }, dauer: { value: 3 }, breite: { value: .6 }, gross: { value: 1 }, hell: { value: 1 } }, funke = art === 'funken', feuer = art === 'feuer';
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 sa; uniform float alter, gr, tempo, dauer, breite, gross; uniform vec3 richtung; varying float vA; varying vec2 vS;
      void main(){ float start = sa.w * dauer * ${funke ? '.35' : '.8'}, t = alter - start, leben = ${funke ? '.5 + sa.z * 1.4' : '1.4 + sa.z * 1.6'}, l = t / leben; float w = sa.x * 6.283, k = sqrt(sa.y) * breite; vec3 a = normalize(cross(richtung, vec3(.3, .8, .1))), b = cross(richtung, a);
        vec3 v = (richtung + (a * cos(w) + b * sin(w)) * k) * tempo * (.35 + .9 * fract(sa.z * 7.)); vec3 p = position + v * ${funke ? 't' : '(1. - exp(-t * 1.1)) / 1.1'};
        vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; float s = gr * gross * ${funke ? '.075' : '(.25 + l * 2.2)'} / max(-q.z, .1); gl_PointSize = clamp(s, 1.5, 600.); vA = t < 0. || l > 1. ? 0. : ${funke ? '(1. - l)' : 'smoothstep(0., .12, l) * (1. - l) * (1. - l)'}; vS = sa.xy * 9.; if (vA <= 0.) gl_Position = vec4(9.); }`,
    fragmentShader: `uniform float hell; varying float vA; varying vec2 vS; ${RAUSCH} void main(){ vec2 u = gl_PointCoord - .5; float d = length(u) * 2.; ${funke ? 'gl_FragColor = vec4(vec3(12., 5.6, 1.9) * hell * vA * pow(max(1. - d, 0.), 2.), 1.);'
      : feuer ? 'float w = vS.x * 3. + vA * 2., c = cos(w), s = sin(w); u = mat2(c, -s, s, c) * u; float n = wert(u * 4. + vS) * .6 + wert(u * 9. + vS) * .4, q = smoothstep(1., .1, d + (n - .5) * .9) * smoothstep(.15, .75, n); gl_FragColor = vec4(mix(vec3(1.6, .16, .01), vec3(7., 3.2, .9), clamp(vA * 1.6 * q, 0., 1.)) * q * vA * hell * .55, 1.);' : 'float w = vS.x * 3., c = cos(w), s = sin(w); u = mat2(c, -s, s, c) * u; vec2 q = u * 3.2 + vS; q += .7 * vec2(wert(q * 1.3 + 4.), wert(q * 1.3 + 9.)); float n = wert(q) * .5 + wert(q * 2.1 + 3.) * .3 + wert(q * 4.3 + 7.) * .2; gl_FragColor = vec4(vec3(.72, .8, .86) * hell * pow(max(1. - d, 0.), 1.3) * smoothstep(.22, .95, n) * vA * .2, 1.);'} }` }));
  m.frustumCulled = false; m.renderOrder = 6; m.userData = u; return m;
}

// Leuchtende Bänder von a nach b, immer zur Kamera gedreht: Triebwerksflammen, Feuerschweife
export class Streifen {
  constructor(n = 40) {
    this.n = n; this.i = 0; const a = f => new Float32Array(n * 4 * f), g = new T.BufferGeometry(); this.d = { a: a(3), b: a(3), farbe: a(4), art: a(4) };
    for (const [k, f] of [['a', 3], ['b', 3], ['farbe', 4], ['art', 4]]) g.setAttribute(k, new T.BufferAttribute(this.d[k], f)); g.setAttribute('position', new T.BufferAttribute(a(3), 3)); const ix = []; for (let i = 0; i < n; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); g.setIndex(ix);
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 a, b; attribute vec4 farbe, art; varying vec4 vF; varying vec3 vU; void main(){ vec4 p = viewMatrix * vec4(a, 1.), q = viewMatrix * vec4(b, 1.); vec3 r = q.xyz - p.xyz; vec3 m = mix(p.xyz, q.xyz, art.x); vec3 s = normalize(cross(r, m) + vec3(1e-6)); float w = mix(farbe.a, art.z, art.x);
        vF = farbe; vU = vec3(art.x, art.y, art.w); vec3 e = m + s * art.y * w - normalize(r) * (1. - art.x) * farbe.a * .6; gl_Position = projectionMatrix * vec4(e, 1.); }`,
      fragmentShader: `uniform float zeit; varying vec4 vF; varying vec3 vU; ${RAUSCH} void main(){ float n = wert(vec2(vU.x * 9. - zeit * 7., vU.y * 2.5 + vU.z * 17.)) * .6 + wert(vec2(vU.x * 26. - zeit * 16., vU.y * 6. + vU.z * 31.)) * .4;
        float r = abs(vU.y) * (1. + .5 * n * vU.x), quer = pow(max(1. - r, 0.), 1.7), kern = exp(-r * r * 22.) * exp(-vU.x * 5.); float l = pow(1. - vU.x, 1.8) * smoothstep(0., .035, vU.x); gl_FragColor = vec4((vF.rgb * quer * mix(1., n * 1.7, min(vU.x * 2.5, 1.)) + (vF.rgb * .6 + dot(vF.rgb, vec3(.5))) * kern) * l, 1.); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
  }
  leer() { this.d.farbe.fill(0); this.d.art.fill(0); this.d.a.fill(0); this.d.b.fill(0); this.i = 0; }
  an(a, b, breitA, breitB, r, g, bl) { const i = this.i++; if (i >= this.n) return; const A = a.toArray ? a.toArray() : a, B = b.toArray ? b.toArray() : b; for (let e = 0; e < 4; e++) { const k = i * 4 + e; this.d.a.set(A, k * 3); this.d.b.set(B, k * 3); this.d.farbe.set([r, g, bl, breitA], k * 4); this.d.art.set([e >> 1, e & 1 ? 1 : -1, breitB, i * .37], k * 4); } }
  fertig() { for (const k in this.d) this.mesh.geometry.attributes[k].needsUpdate = true; }
}

// ---------- Station Erebos (Maße wie das Hologramm auf dem Beobachtungsdeck, mal 120) ----------
const WEISS = '#c3c7c4', GRAU = '#6f777a', DUNKEL = '#2a2f33', ORANGE = '#c8551c', SCHWARZ = '#121416';
const KAPUTT = [.35, 1.25];           // Sektor C, auf dem Hologramm rot
export const RING = { innen: 62.4, aussen: 74.4, hoch: 4.2 }, SCHLEUSE = 1.571, HANGAR = 80, BAHNDUESEN = [[11.5, 0], [-11.5, 0], [0, 11.5], [0, -11.5]];
function station(stoff) {
  const b = new Bau(), z = wuerfeln(4417), N = 60, w0 = 6.28318 / N;
  for (let i = 0; i < N; i++) {
    const w = (i + .5) * w0, mitte = (KAPUTT[0] + KAPUTT[1]) / 2, ab = Math.abs(w - mitte) / ((KAPUTT[1] - KAPUTT[0]) / 2), weg = Math.max(0, 1.18 - ab), innen = ab < .34;
    // x zeigt nach außen, z entlang des Rings
    b.bei(Math.cos(w) * 68.4, 0, Math.sin(w) * 68.4, 0, -w, 0, () => {
      b.s.u = i * 13.7; const art = i % 5 === 0 ? 2 : i % 3, S = Math.min(1, weg * 1.5), L = 7.15;
      if (innen && z() < .75) {                         // aufgerissen: nur noch Spanten
        for (const x of [-5, 0, 5]) if (z() < .7) { b.stil({ f: SCHWARZ, weg: 1, rau: .9, met: .2, tafel: 1.2 }); b.balken([x, z(-4, -2), z(-4, -2)], [x + z(-1, 1), z(2, 4), z(-1, 4)], .35, .5); b.balken([x, z(-3, 3), -3.5], [x + z(-2, 2), z(-3, 3), z(1, 4)], .3); }
        b.stil({ f: GRAU, weg: 1, tafel: 1.1 }); b.bei(z(-3, 3), z(-3, 3), z(-2, 2), z(-1, 1), z(-1, 1), z(-1, 1), () => b.kasten(0, 0, 0, z(2, 6), .22, z(2, 5), .05)); return;
      }
      if (S > .3) {                                      // Randzone: offene Module mit sichtbaren Decks
        b.stil({ f: GRAU, weg: S, tafel: 1.1, rau: .7 }); b.kasten(0, -3.6, 0, 11, .5, L, .1); if (z() < .7) b.kasten(0, 3.6, 0, 11, .5, L, .1); b.kasten(-5.2, 0, 0, .5, 7, L, .1); if (z() < .5) b.kasten(5.3, z(-2, 2), 0, .4, 3.4, L, .1);
        b.stil({ f: DUNKEL, weg: S, tafel: .8 }); b.kasten(0, 0, 0, 10.4, .3, L); for (let k = 0; k < 5; k++) b.kasten(z(-4, 4), z(-3, 3), z(-3, 3), z(.6, 2), z(.6, 2.2), z(.6, 2), .1);
        for (let k = 0; k < 4; k++) b.balken([z(-5, 5), z(-3.6, 3.6), -3.4], [z(-5, 6), z(-3.6, 3.6), 3.6], .16);
        if (z() < .6) { b.stil({ f: '#ff7a2c', em: 9, rau: .5, tafel: 0, weg: .5 + z(.02, .4) }); b.kasten(z(-3, 3), .3, z(-2, 2), .8, .1, .1); }
      } else {
        const hell = [WEISS, WEISS, '#a9aeac'][art];
        b.stil({ f: hell, weg: S, tafel: 1.5, rau: .5, met: .15 }); b.kasten(0, 0, 0, 11.6, 7.4, L - .3, 1.5);
        b.stil({ f: GRAU, weg: S, tafel: .9, met: .6 }); for (const s of [-1, 1]) { b.kasten(0, s * 3.85, 0, 7.4, .5, L - 1.2, .16); }
        if (art === 0) for (const s of [-1, 1]) { b.stil({ f: DUNKEL, tafel: .6, met: .7, weg: S }); for (let k = -2; k <= 2; k++) b.kasten(k * 1.3, s * 4.3, 0, .8, .6, L - 2.2, .1); }
        if (art === 1) for (const s of [-1, 1]) { b.stil({ f: '#8d9290', tafel: .8, met: .3, weg: S }); b.kasten(z(-2, 2), s * 4.4, z(-1, 1), z(1.4, 3), .9, z(1.6, 3), .25); b.stil({ f: GRAU, met: .8 }); b.rohr([-4, s * 4.25, -3], [-4, s * 4.25, 3], .22); b.rohr([-3.4, s * 4.2, -3], [-3.4, s * 4.2, 3], .14); if (z() < .3) b.rohr([z(-2, 2), s * 4, 0], [z(-2, 2), s * z(7, 10), 0], .07, 5, .03); }
        if (art === 2) { b.stil({ f: '#9aa09d', met: .35, tafel: .9, weg: S }); for (const y of [-1.9, 1.9]) b.bei(5.9, y, 0, 1.5708, 0, 0, () => b.dreh([[.05, -3], [.9, -2.6], [1.15, -2], [1.15, 2], [.9, 2.6], [.05, 3]], 14)); }
        else {                                            // Fensterband außen
          b.stil({ f: SCHWARZ, rau: .22, met: .1, tafel: .7 }); b.kasten(5.72, .9, 0, .3, 1.25, L - 1.4, .08); b.kasten(5.72, -1.5, 0, .3, .8, L - 1.8, .08);
          for (const [y, h] of [[.9, .8], [-1.5, .42]]) for (let k = -3; k <= 3; k++) { const p = z(); if (p < .82) continue; const art2 = z(); b.stil({ f: art2 < .5 ? '#ffd9a0' : art2 < .8 ? '#ff2a18' : '#bfe4ff', em: p > .94 ? 3.4 : 1.3, tafel: 0, weg: z() < .3 ? .5 + z(.02, .4) : 0 }); b.kasten(5.86, y, k * .8, .08, h, .56); }
        }
        if (i % 4 === 1) { b.stil({ f: ORANGE, tafel: 1.2, rau: .5, weg: S }); b.kasten(5.75, 0, L / 2 - 1, .3, 5, .5, .06); b.kasten(0, 3.76, L / 2 - 1, 8.6, .2, .5, .05); }
      }
      if (weg < .5) { b.stil({ f: DUNKEL, met: .6, tafel: .8, weg: S }); b.kasten(0, 0, 3.58, 10, 6.2, .7, 1); b.stil({ f: GRAU, met: .8, tafel: .6, weg: S }); for (const y of [-2.7, 2.7]) b.rohr([6.15, y, -3.7], [6.15, y, 3.7], .24); b.rohr([-6, 0, -3.3], [-6, 0, 3.3], .5, 10); }
      if (i % 6 === 2 && weg <= 0) { b.stil({ f: '#ff2a14', em: 26, tafel: 0, weg: .1 + (i % 7) * .05 }); b.kasten(6.1, 3.4, 0, .3, .3, .3); }
    });
  }
  // Speichen als Fachwerk mit Fahrstuhlröhre
  for (let i = 0; i < 6; i++) { const w = i / 6 * 6.28318; b.bei(0, 0, 0, 0, -w, 0, () => {
    const kap = Math.abs(w - .8) < .45, ende = kap ? 50 : 62.5; b.s.u = i * 31;
    b.stil({ f: '#a2a7a5', tafel: 1.2, met: .3 }); b.rohr([12, 0, 0], [ende, 0, 0], 1.35, 12); b.stil({ f: DUNKEL, met: .7, tafel: .7 }); for (let x = 16; x < ende; x += 7.2) b.bei(x, 0, 0, 0, 0, -1.5708, () => b.dreh([[1.65, -.3], [1.65, .3]], 12, false));
    b.stil({ f: GRAU, met: .75, tafel: .6, rau: .45 }); const H = 2.5, n = Math.floor((ende - 12) / 5.05), x = k => 12 + k * 5.05;
    for (const y of [-H, H]) for (const s of [-H, H]) { b.balken([12, y, s], [ende, y, s], .32); for (let k = 0; k < n; k++) b.balken([x(k), y, s], [x(k + 1), k % 2 ? y : -y, k % 2 ? -s : s], .14); }
    for (let k = 0; k <= n; k++) { for (const s of [-H, H]) { b.balken([x(k), -H, s], [x(k), H, s], .18); b.balken([x(k), s, -H], [x(k), s, H], .18); } }
  }); }
  // Nabe
  b.s.u = 0; b.stil({ f: WEISS, tafel: 1.6, met: .15, rau: .5 }).dreh([[3, -53], [5.5, -50], [9.6, -44], [9.6, -21], [11, -19]], 20, false); b.dreh([[15.6, -8], [16.4, -6.5], [16.4, 3.5], [15.6, 5]], 24, false); b.dreh([[12, 14], [12, 35], [10.5, 37], [7.2, 48], [6, 50]], 20, false);
  b.stil({ f: DUNKEL, tafel: 1, met: .6 }).dreh([[8.4, -21], [8.4, -8]], 20); b.dreh([[10.4, 5], [10.4, 14]], 20); b.stil({ f: GRAU, met: .7, tafel: .9 });
  for (const [y, r] of [[-44, 9.9], [-33, 9.9], [-21, 10], [14.5, 12.3], [24, 12.3], [34, 12.3]]) b.dreh([[r, y], [r + .3, y + .3], [r + .3, y + 1], [r, y + 1.3]], 20, false);
  for (let i = 0; i < 46; i++) { const w = z(0, 6.283), y = z() < .5 ? z(-42, -22) : z(16, 33), r = y < 0 ? 9.6 : 12; b.bei(Math.cos(w) * r, y, Math.sin(w) * r, 0, -w, 0, () => { const p = z(); b.stil({ f: [GRAU, WEISS, DUNKEL, '#8d9290'][z(0, 4) | 0], met: z(.1, .7), tafel: .8 }); if (p < .7) b.kasten(0, 0, 0, z(.8, 2), z(1, 4.5), z(1, 3.4), .2); else b.rohr([.4, -3, 0], [.4, 3, 0], z(.2, .5)); if (p > .55 && p < .66) { b.stil({ f: '#ffd9a0', em: 2.5, tafel: 0 }); b.kasten(1.02, 0, 0, .06, .5, 1.1); } }); }
  // Masten und Schüsseln
  b.stil({ f: GRAU, met: .8, tafel: .5 }); b.rohr([0, 50, 0], [0, 82, 0], .8, 8, .16); b.rohr([2.4, 49, 1], [2.4, 66, 1], .22, 6, .08); b.rohr([-2.4, 49, -1], [-2.4, 60, -1], .22, 6, .08); b.rohr([0, -53, 0], [0, -64, 0], .7, 8, .3);
  b.stil({ f: '#ff2a14', em: 40, tafel: 0, weg: .2 }).kasten(0, 82.3, 0, .6, .6, .6);
  for (const [x, y, k, r] of [[8.5, 41, .9, 5], [-9, 40, -.7, 3.6]]) { b.stil({ f: GRAU, met: .7, tafel: .5 }); b.rohr([x * .5, y, 0], [x, y + 2, 2], .4); b.bei(x, y + 2, 2, .9, k, 0, () => { b.stil({ f: WEISS, tafel: 1, met: .1 }); b.dreh([[.4, 0], [r * .5, .35], [r * .85, 1.1], [r, 1.7]], 24); b.dreh([[r, 1.7], [r * .85, 1.25], [r * .5, .5], [.02, .15]], 24); b.stil({ f: DUNKEL }); b.rohr([0, 0, 0], [0, 3.4, 0], .12); }); }
  // Sonnensegel, eines ist abgerissen
  for (const s of [-1, 1]) { b.stil({ f: GRAU, met: .8, tafel: .6 }); b.balken([s * 11, 40.8, 0], [s * 62, 40.8, 0], 1); for (let k = 0; k < 5; k++) { if (s > 0 && k === 4) continue; b.bei(s * (23.4 + k * 8.4), 40.8, 0, .5 + (s > 0 && k === 3 ? .5 : 0), 0, s > 0 && k === 3 ? -.2 : 0, () => { for (const y of [-1, 1]) if (!(s > 0 && k === 2 && y > 0)) { b.stil({ f: '#0b1a35', rau: .22, met: .55, tafel: .34 }); b.kasten(0, 0, y * 8.2, 7.6, .16, 14); b.stil({ f: GRAU, met: .8, tafel: .6 }); for (const e of [-3.85, 3.85]) b.balken([e, 0, y * 1], [e, 0, y * 15.3], .22); b.balken([-3.9, 0, y * 15.3], [3.9, 0, y * 15.3], .22); } }); } }
  // Hauptschleuse 2: Andockkragen am Außenring, zeigt nach +z
  b.bei(0, 0, RING.aussen - .4, 0, 0, 0, () => {
    b.s.u = 3; b.stil({ f: WEISS, tafel: 1, met: .2 }); b.kasten(0, 0, .5, 9, 7.6, 3, .7); b.stil({ f: GRAU, met: .6, tafel: .7 });
    b.bei(0, 0, 2, 1.5708, 0, 0, () => { b.dreh([[3.1, 0], [3.1, 2.2], [2.75, 2.6], [2.1, 2.6]], 24, false); b.dreh([[2.1, 2.6], [2.1, .2], [.02, .2]], 24, false); b.stil({ f: ORANGE, tafel: .8 }); b.dreh([[3.16, 1.2], [3.16, 1.6]], 24); });
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .5; b.bei(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 3.2, 0, 0, a, () => { b.stil({ f: DUNKEL, met: .7, tafel: .5 }); b.kasten(0, 0, 0, .8, .7, 2.4, .16); b.kasten(-.4, 0, 1.4, .9, .45, .5, .1); }); }
    for (const x of [-3.7, 3.7]) for (const y of [-2.8, 2.8]) { b.stil({ f: '#ffe2b0', em: 11, tafel: 0, weg: x > 0 && y > 0 ? .8 : 0 }); b.kasten(x, y, 2.1, .7, .35, .14); }
    b.stil({ f: SCHWARZ, tafel: 1 }); for (let k = -3; k <= 3; k++) b.kasten(k * 1.1, 3.55, 2.02, .5, .28, .05);
  });
  // Hangar am linken Ringende, Tor zeigt nach -x
  b.bei(-HANGAR, 0, 0, 0, 0, 0, () => { b.s.u = 9; b.stil({ f: WEISS, tafel: 1.4, met: .15 }); for (const y of [-8.2, 8.2]) b.kasten(6, y, 0, 24, 3.4, 26, .9); for (const s of [-1, 1]) b.kasten(6, 0, s * 11.6, 24, 13.6, 3.2, .7); b.stil({ f: DUNKEL, tafel: 1, met: .5 }); b.kasten(16, 0, 0, 1, 14, 21);
    b.stil({ f: ORANGE, tafel: 1 }); for (const y of [-6.7, 6.7]) b.kasten(-5.9, y, 0, .4, .5, 20, .05); b.stil({ f: '#ffd9a0', em: 5, tafel: 0 }); for (const y of [-6.3, 6.3]) for (let k = -3; k <= 3; k++) b.kasten(-4 + (k & 1) * 6, y, k * 2.8, 3, .1, .3); b.stil({ f: '#ff2a14', em: 14, tafel: 0, weg: .2 }); for (const s of [-1, 1]) b.kasten(-6.2, 8.9, s * 11.6, .5, .5, .5); });
  // Bahntriebwerke unten an der Nabe
  for (const [x, z2] of BAHNDUESEN) { b.stil({ f: GRAU, met: .6, tafel: .8 }); b.kasten(x * .86, -35.5, z2 * .86, 5, 9, 5, .9); b.bei(x, -41, z2, 3.14159, 0, 0, () => { b.stil({ f: DUNKEL, met: .75, tafel: .6 }); b.dreh([[2, -1.5], [1.5, 0], [1.4, .8], [3.1, 5.6], [2.9, 5.7], [1.2, 1], [.02, .8]], 26); for (const y of [2, 3.2, 4.4]) b.dreh([[1.5 + y * .28, y], [1.66 + y * .28, y + .12], [1.5 + y * .28, y + .24]], 26); }); }
  return b.netz(stoff);
}

// ---------- Bergungsschiff Lumen, 19 m lang, Bug zeigt nach -z ----------
const achteck = (b, h, f, z, y = 0) => [[-b + f, -h], [b - f, -h], [b, -h + f], [b, h - f], [b - f, h], [-b + f, h], [-b, h - f], [-b, -h + f]].reverse().map(([x, q]) => [x, q + y, z]);
export const DUESEN = [[-1.55, .15, 9.5], [1.55, .15, 9.5]], KRAGEN = -10.2;
export function lumen(stoff) {
  const b = new Bau(), z = wuerfeln(91), W = '#cfcbbf', O = '#d2591b';
  b.stil({ f: W, tafel: .62, met: .12, rau: .46 });
  b.huelle([achteck(1.05, .85, .4, 6.6, .1), achteck(1.6, 1.25, .5, 5.6, .1), achteck(1.6, 1.25, .5, -3.6, .1), achteck(1.75, 1.35, .55, -3.9), achteck(1.75, 1.35, .55, -6.2), achteck(1.5, 1.05, .5, -7.6, -.1), achteck(1.18, .78, .4, -8.7, -.22)]);
  // Kanzel
  b.stil({ f: '#0a1016', rau: .08, met: .3, tafel: 0 }); b.huelle([achteck(1.2, .42, .3, -4.6, 1.5), achteck(1.2, .5, .3, -5.4, 1.42), achteck(.95, .3, .22, -7.25, .92)]);
  b.stil({ f: DUNKEL, met: .5, tafel: .4 }); for (const x of [-1, -.36, .36, 1]) b.balken([x * 1.02, 1.95, -5.35], [x * .85, 1.24, -7.2], .1, .12); b.balken([-1.2, 1.6, -5.4], [1.2, 1.6, -5.4], .1, .5); b.balken([-1.12, 1.62, -6.3], [1.12, 1.62, -6.3], .09, .08);
  b.stil({ f: '#ffc98a', em: .9, tafel: 0 }); b.kasten(0, 1.35, -5.5, 1.1, .12, .1);
  // Andockstutzen am Bug
  b.bei(0, -.22, -8.6, -1.5708, 0, 0, () => { b.stil({ f: GRAU, met: .7, tafel: .4 }); b.dreh([[.95, 0], [.95, .5], [1.15, .6], [1.15, 1.1], [.98, 1.3], [.8, 1.3]], 20, false); b.dreh([[.8, 1.3], [.8, .4], [.02, .4]], 20, false); b.stil({ f: O, tafel: .4 }); b.dreh([[1.17, .76], [1.17, .94]], 20); });
  // Rücken und Bauch: Tanks, Leitungen, Rippen, Kran
  for (const s of [-1, 1]) {
    b.stil({ f: '#8c918f', met: .45, tafel: .5, rau: .4 }); for (const zz of [-1.9, 1.3]) b.bei(s * 2.02, -.35, zz, 1.5708, 0, 0, () => b.dreh([[.05, -1.45], [.45, -1.3], [.62, -.95], [.62, .95], [.45, 1.3], [.05, 1.45]], 16));
    b.stil({ f: O, tafel: .6, rau: .5 }); b.kasten(s * 1.63, .62, 1, .1, .34, 8.6, .03); b.stil({ f: DUNKEL, met: .6, tafel: .4 }); for (let k = 0; k < 6; k++) b.kasten(s * 1.72, -.1, -3.2 + k * 1.7, .32, 2.1, .22, .06);
    // Triebwerksgondeln
    b.stil({ f: W, tafel: .55, met: .15, u: 5 }); b.kasten(s * 1.55, .15, 6.6, 1.7, 1.75, 2.8, .4); b.stil({ f: DUNKEL, met: .75, tafel: .35 });
    b.bei(s * 1.55, .15, 8, 1.5708, 0, 0, () => { b.dreh([[.62, 0], [.7, .3], [.56, .5], [.86, 1.5], [.8, 1.52], [.5, .6], [.3, .25], [.02, .2]], 22); for (const y of [.75, 1, 1.25]) b.dreh([[.62 + y * .13, y], [.66 + y * .13, y + .04], [.62 + y * .13, y + .08]], 22); });
    b.kasten(s * 1.55, 1.12, 6.5, .9, .3, 1.8, .1); b.stil({ f: GRAU, met: .7, tafel: .4 }); b.leitung([[s * .7, 1.42, 5], [s * .7, 1.5, 3], [s * .95, 1.5, 2.4], [s * .95, 1.45, -3]], .07); b.leitung([[s * .5, -1.3, 5], [s * .5, -1.36, -3]], .1);
    // Lagedüsen
    for (const zz of [-6.6, 5.1]) { b.stil({ f: GRAU, met: .5, tafel: .3 }); b.kasten(s * 1.72, .72, zz, .4, .42, .62, .08); b.stil({ f: SCHWARZ, tafel: 0, rau: .9 }); for (const y of [-.12, .12]) b.kasten(s * 1.93, .72 + y, zz, .04, .13, .13); }
    b.stil({ f: '#fff0cf', em: 7, tafel: 0 }); b.kasten(s * 1.05, -.98, -7.7, .3, .16, .2);
    b.stil({ f: s < 0 ? '#ff2413' : '#1cff5e', em: 9, tafel: 0 }); b.kasten(s * 1.84, .1, -4.6, .08, .12, .2);
  }
  b.stil({ f: '#8c918f', tafel: .45, met: .4 }); for (let k = 0; k < 13; k++) b.kasten(z(-.8, .8), 1.4, z(-3, 5), z(.3, .9), z(.12, .4), z(.4, 1.3), .06);
  b.stil({ f: O, tafel: .5, met: .2 }); b.kasten(-.3, 1.62, 3.9, .8, .5, .8, .1); b.balken([-.3, 1.85, 3.9], [-.3, 2.35, .2], .3, .34); b.balken([-.3, 2.35, .2], [-.3, 1.75, -2.3], .22, .26); b.stil({ f: GRAU, met: .9, tafel: .3 }); b.balken([-.3, 1.75, 3.2], [-.3, 2.1, 1.2], .1); b.kasten(-.3, 1.62, -2.45, .34, .3, .4, .07);
  b.stil({ f: GRAU, met: .8, tafel: .3 }); b.rohr([.7, 1.3, 4.6], [.7, 3.2, 5], .05, 6, .02); b.rohr([.95, 1.3, 4.5], [.95, 2.5, 4.7], .035, 6, .02);
  b.stil({ f: '#ff2a14', em: 22, tafel: 0, weg: .3 }); b.kasten(.7, 3.24, 5, .09, .09, .09);
  for (const s of [-1, 1]) { b.stil({ f: '#2c2d2b', tafel: 0, rau: .7 }); schrift(b, 'LUMEN', s * 1.612, -.42, s > 0 ? 3.3 : -.9, .62, s); }
  return b.netz(stoff);
}
const ZEICHEN = { L: ['100', '100', '100', '100', '111'], U: ['101', '101', '101', '101', '111'], M: ['10001', '11011', '10101', '10001', '10001'], E: ['111', '100', '110', '100', '111'], N: ['1001', '1101', '1011', '1001', '1001'] };
/** Kühlkreis 2 an der Backbordseite des Bugs: heil oder gerissen (stelle), dazu ein Splitter des Andockkragens. Hängt an der Lumen */
export const RISS = [-1.86, .36, -5.75];
function kuehlkreis(stoff) {
  const g = new T.Group(), teil = tun => { const b = new Bau(); tun(b); const n = b.netz(stoff); g.add(n); return n; }, [x, y, m] = RISS, K = '#6fa7b8';
  const rohr = (b, p) => { b.stil({ f: K, tafel: .5, met: .55, rau: .34 }); b.leitung(p, .085, 14); for (const q of p.slice(1, -1)) b.bei(...q, 0, 0, 0, () => b.dreh([[.001, -.085], [.06, -.06], [.085, 0], [.06, .06], [.001, .085]], 14)); };
  teil(b => { rohr(b, [[-1.35, y, -7.9], [x, y, -7.3], [x, y, m - .34]]); rohr(b, [[x, y, m + .34], [x, y, -3.6], [-1.6, y, -3.3]]); rohr(b, [[-1.35, y - .24, -7.9], [x, y - .24, -7.3], [x, y - .24, -3.6], [-1.6, y - .24, -3.3]]);
    for (const z of [-7.0, -4.9, -4.0]) { b.stil({ f: DUNKEL, met: .7, tafel: 0, rau: .5 }); b.kasten(x + .04, y - .12, z, .26, .52, .09, .02); } for (const z of [-6.75, -4.7]) { b.stil({ f: '#d2591b', tafel: 0, rau: .5 }); b.zwischen([x, y, z], [x, y, z + .13], l => b.dreh([[.09, 0], [.09, l]], 16)); } });
  const ganz = teil(b => rohr(b, [[x, y, m - .36], [x, y, m + .36]])), riss = teil(b => { rohr(b, [[x, y, m - .36], [x - .02, y + .01, m - .20], [x - .15, y + .07, m - .06]]); rohr(b, [[x, y, m + .36], [x - .01, y - .01, m + .24], [x - .10, y - .09, m + .12]]);
    b.stil({ f: '#15181a', tafel: 0, rau: .9 }); b.bei(x - .15, y + .07, m - .06, 1.2, -.75, 0, () => b.dreh([[.088, 0], [.10, .03], [.001, -.05]], 14)); for (let i = 0; i < 7; i++) { const w = i * .9; b.stil({ f: '#a9c6cf', met: .8, rau: .25, tafel: 0 }); b.balken([x - .15 + Math.cos(w) * .08, y + .07 + Math.sin(w) * .08, m - .07], [x - .2 + Math.cos(w) * .17, y + .1 + Math.sin(w) * .17, m + .03 + (i % 3) * .03], .035, .008); } });
  const splitter = teil(b => { b.stil({ f: GRAU, met: .8, tafel: .3, rau: .35, weg: .3 }); b.kasten(0, 0, 0, .55, .07, .3, .02); b.stil({ f: '#d2591b', tafel: 0, rau: .5 }); b.kasten(.1, .04, 0, .12, .03, .3, .005); });
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const p = c.getContext('2d'); p.fillStyle = '#d8d3c4'; p.fillRect(0, 0, 512, 96); p.fillStyle = '#d2591b'; p.fillRect(0, 0, 26, 96); p.fillStyle = '#1b2022'; p.font = '700 66px Saira, sans-serif'; p.textBaseline = 'middle'; p.fillText('KÜHLKREIS 2', 46, 52); for (let i = 0, z = wuerfeln(3); i < 50; i++) { p.fillStyle = `rgba(70,60,48,${z(.05, .35)})`; p.fillRect(z(0, 512), z(0, 96), z(2, 40), z(1, 3)); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const s = new T.Mesh(new T.PlaneGeometry(1.0, .1875), new T.ShaderMaterial({ uniforms: { t: { value: t } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 vU; void main(){ gl_FragColor = vec4(texture2D(t, vU).rgb * .22, 1.); }' }));
  s.position.set(-1.79, .86, -5.3); s.rotation.y = -Math.PI / 2; g.add(s);
  return { gruppe: g, splitter, stelle(kaputt) { ganz.visible = !kaputt; riss.visible = !!kaputt; }, schild: s };
}
function schrift(b, wort, x, y, z, h, s) { const d = h / 5; let q = 0; for (const c of wort) { ZEICHEN[c].forEach((zeile, r) => [...zeile].forEach((k, i) => { if (k === '1') b.kasten(x, y + (4 - r) * d, z - s * (q + i) * d, .02, d * 1.01, d * 1.01); })); q += ZEICHEN[c][0].length + 1; } }

// ---------- Cockpit der Lumen (steht weit weg von der Station), Blick nach -z ----------
/** Warnmeldung, die sich im Cockpit über die Tonspur legt */
export function warnschirm() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(.62, .3), new T.ShaderMaterial({ uniforms: { t: { value: t }, zeit: allgemein.zeit, an: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D t; uniform float zeit, an; varying vec2 vU; void main(){ vec3 c = texture2D(t, vU).rgb; gl_FragColor = vec4(c * c * 1.9 * an * (.86 + .14 * sin(vU.y * 900.)) + vec3(.012, .004, .003), 1.); }' }));
  m.position.set(-.02, .2, -.85); m.rotation.order = 'YXZ'; m.rotation.x = .42; m.translateY(.070); m.translateZ(-.13); m.rotateX(-1.5708); m.visible = false; let alt = '';
  /** titel, zeile, wert 0..1 (Balken), rot = blinkt */
  m.zeige = (titel, zeile, wert, farbe = '#ff4a24') => { const k = titel + zeile + Math.round(wert * 200) + farbe; m.visible = true; if (k === alt) return; alt = k; g.fillStyle = '#0b0403'; g.fillRect(0, 0, 1024, 512); g.fillStyle = farbe; g.fillRect(0, 0, 1024, 92); g.fillStyle = '#0b0403'; g.font = '700 62px Saira, sans-serif'; g.textBaseline = 'middle'; g.fillText(titel, 34, 50); g.fillStyle = '#ffe9dc'; g.font = '600 96px Saira, sans-serif'; g.fillText(zeile, 34, 200);
    g.strokeStyle = farbe; g.lineWidth = 6; g.strokeRect(36, 330, 952, 92); g.fillStyle = farbe; for (let i = 0; i < 40; i++) if (i / 40 < wert) g.fillRect(50 + i * 23.2, 344, 17, 64); t.needsUpdate = true; };
  return m;
}
export const COCKPIT = new T.Vector3(0, 900, 600);
const weich = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function glied(p, a, b, r1, r2) { const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], h = Math.max(0, Math.min(1, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2))); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (r1 + (r2 - r1) * h); }
// Raumanzug-Handschuh in cm, Daumen und Zeigefinger halten einen Regler bei (0,0,0), Unterarm kommt von rechts hinten
export function handschuh(x, y, z) {
  const p = [x, y, z], F = (l, r, e) => { let d = 9; for (let i = 1; i < l.length; i++) d = Math.min(d, glied(p, l[i - 1], l[i], r - (i - 1) * .07, r - i * .07)); for (let i = 1; i < l.length - 1; i++) d = weich(d, Math.hypot(x - l[i][0], y - l[i][1], z - l[i][2]) - r * 1.02, .3); return d + e * Math.sin((x + y + z) * 6) * .012; };
  let h = glied(p, [3.6, 5.2, 5.2], [6.4, 6.2, 10.2], 2.5, 2.7); h = weich(h, glied(p, [6, 4.4, 4.6], [7.8, 5.4, 9.6], 2.1, 2.4), 1.6);
  let d = F([[2.6, 6.4, 3.6], [1.5, 6.2, -.4], [.9, 3.6, -1.9], [.35, 1.3, -1.5]], 1.12, 1);
  d = Math.min(d, F([[4.6, 6.3, 3.4], [3.9, 6.0, -.9], [3.1, 3.2, -2.3], [2.4, 1.2, -1.3]], 1.14, 1)); d = Math.min(d, F([[6.5, 5.6, 3.7], [6.2, 5.1, -.3], [5.5, 2.6, -1.4], [4.8, 1.3, -.1]], 1.08, 1)); d = Math.min(d, F([[8.1, 4.6, 4.4], [8.1, 3.9, 1.2], [7.5, 2.0, .3], [6.9, 1.2, 1.3]], .96, 1));
  d = Math.min(d, F([[4, 4, 7.2], [1.5, 2.9, 4.6], [.1, 1.4, 1.9]], 1.2, 1));
  h = weich(h, d, 1.1);
  const arm = glied(p, [7.4, 6.4, 11.5], [15, 10, 30], 3.5, 4.6) + Math.sin((x * .45 + y * .2 + z) * 1.35) * .16; h = weich(h, arm, .5);
  return h;
}
function cockpit(stoff) {
  const g = new T.Group(), b = new Bau(), z = wuerfeln(52);
  // Rahmen um die Scheibe
  b.stil({ f: '#3a4043', tafel: .22, met: .4, rau: .5 }); const R = [[-.95, .42], [-.7, 1.28], [.7, 1.28], [.95, .42]];
  for (let i = 0; i < 4; i++) { const p = R[i], q = R[(i + 1) % 4]; b.balken([p[0], p[1], -1.35], [q[0], q[1], -1.35], .11, .16); }
  for (const s of [-1, 1]) { b.kasten(s * 1.2, .9, -1.36, .56, 1.5, .1, .02); const l = [[s * .93, .40, -1.4], [s * .66, 1.36, -1.4], [s * 1.3, 1.36, -1.4], [s * 1.3, .40, -1.4]]; b.flaeche(l); b.flaeche([...l].reverse()); }
  for (const x of [-.27, .27]) b.balken([x * 1.25, .42, -1.36], [x * .95, 1.28, -1.34], .05, .1);
  b.stil({ f: '#24292c', tafel: .25, met: .3 }); b.kasten(0, 1.62, -1, 2.6, .55, 1.4, .06); for (const s of [-1, 1]) { b.kasten(s * 1.35, .9, -.9, .5, 1.6, 1.6, .08); b.stil({ f: '#4a5154', tafel: .2 }); b.kasten(s * 1.07, 1.12, -.6, .1, .5, .9, .03); b.stil({ f: '#24292c', tafel: .25, met: .3 }); }
  // Schalter an der Decke
  for (let i = 0; i < 26; i++) { const p = z(); b.stil(p > .8 ? { f: p > .93 ? '#ff5a1e' : '#7fd8ff', em: 1.5, tafel: 0 } : { f: '#7a8184', tafel: 0, met: .7 }); b.kasten(-.6 + (i % 13) * .1, 1.335, -.75 + (i / 13 | 0) * .1, .03, .035, .02, .005); }
  // Pult: geneigte Platte
  b.bei(0, .2, -.85, .42, 0, 0, () => {
    b.stil({ f: '#2f3538', tafel: .2, met: .35, rau: .42 }); b.kasten(0, 0, 0, 2.1, .1, .75, .02); b.stil({ f: '#1b1f22', tafel: 0, rau: .5 }); b.kasten(-.02, .055, -.13, .66, .02, .34, .008); b.kasten(.62, .053, .02, .42, .014, .5, .006); b.kasten(-.66, .053, .02, .42, .014, .5, .006);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) { const p = z(); if (p < .12) continue; b.stil(p > .7 ? { f: ['#ffb05a', '#ffb05a', '#dff2ff', '#ff4a1c'][z(0, 4) | 0], em: z(.35, 1.5), tafel: 0 } : { f: '#596165', tafel: 0, rau: .6 }); b.kasten(s * .62 - .15 + i * .075, .068, -.17 + k * .075, .05, .022, .045, .006); }
    b.stil({ f: '#596165', tafel: 0, met: .6 }); for (let k = 0; k < 9; k++) b.kasten(-.28 + k * .07, .066, .1, .014, .03, .014, .004);
    for (const x of [-.24, -.12]) { b.stil({ f: '#0e1012', tafel: 0, rau: .4, met: .6 }); b.bei(x, .055, .22, 0, 0, 0, () => b.dreh([[.035, 0], [.033, .035], [.028, .038], [.02, .038]], 20)); }
  });
  g.add(b.netz(stoff));
  const regler = new T.Group(), k = new Bau(); k.stil({ f: '#0f1113', tafel: 0, rau: .32, met: .75 }); k.dreh([[1.9, -1.9], [1.75, 0], [1.6, .3], [1.3, .35]], 30); for (let i = 0; i < 20; i++) { const w = i / 20 * 6.283; k.kasten(Math.cos(w) * 1.82, -.9, Math.sin(w) * 1.82, .22, 1.6, .22, .06); } k.stil({ f: '#ff7a2c', em: 3, tafel: 0 }); k.kasten(0, .36, -.95, .2, .06, .8);
  k.stil({ f: '#a7a69e', tafel: 0, rau: .85, met: 0 }); k.sdf(handschuh, [-2, -1, -5], [21, 16, 32], .42); k.stil({ f: '#c8551c', tafel: 0, rau: .7 }); k.zwischen([7.3, 6.35, 11.2], [8.9, 7.1, 15], l => k.dreh([[3.5, 0], [3.95, .3], [4.05, l * .5], [3.95, l - .3], [3.5, l]], 26));
  k.stil({ f: '#3a3d3e', tafel: 0, rau: .4, met: .8 }); k.zwischen([8.9, 7.1, 15], [9.3, 7.3, 16], l => k.dreh([[4.0, 0], [4.2, .2], [4.2, l - .2], [4.0, l]], 26));
  regler.scale.setScalar(.012); regler.add(k.netz(stoff)); g.add(regler);
  // Helm von hinten, füllt im Gegenlicht den Bildrand
  const h = new Bau(); h.stil({ f: '#b9b8b0', tafel: .3, rau: .38, met: .05 }); h.dreh([[.13, -.2], [.155, -.16], ...Array.from({ length: 19 }, (_, i) => { const w = -.5 + i / 18 * 2.07; return [Math.max(.001, Math.cos(w) * .17), Math.sin(w) * .172]; })], 72); h.stil({ f: '#23282b', tafel: 0, rau: .5, met: .5 }); h.dreh([[.171, -.03], [.176, -.026], [.176, .012], [.1715, .016]], 72); h.stil({ f: '#8c918f', tafel: 0, met: .6 }); for (const s of [-1, 1]) h.bei(s * .165, -.03, .02, 0, 0, -s * 1.5708, () => h.dreh([[.045, 0], [.045, .02], [.034, .03], [.001, .03]], 28)); h.stil({ f: '#2c3033', tafel: 0, met: .6 }); h.dreh([[.17, -.235], [.19, -.22], [.19, -.19], [.16, -.175]], 36); h.stil({ f: '#a7a69e', tafel: 0, rau: .85 }); h.huelle([achteck(.27, .16, .1, .16, -.36), achteck(.27, .16, .1, -.1, -.36)]); h.kasten(0, -.47, .02, .62, .3, .3, .1); h.stil({ f: ORANGE, tafel: 0, rau: .6 }); h.kasten(0, -.03, .176, .07, .03, .01, .003);
  const helm = h.netz(stoff); g.add(helm); g.position.copy(COCKPIT);
  const schirm = new T.Mesh(new T.PlaneGeometry(.62, .3), new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit, pegel: { value: 0 }, ein: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float zeit, pegel, ein; varying vec2 vU; ${RAUSCH} void main(){ vec2 u = vU; float x = u.x * 2. - 1., hu = exp(-x * x * 3.5), s = floor(u.x * 96.); float a = (wert(vec2(s * .7, floor(zeit * 18.))) * .75 + .25) * hu * (pegel * .42 + .012), y = abs(u.y - .5);
      float bal = smoothstep(a + .006, a, y) * step(.25, fract(u.x * 96.)); vec3 c = mix(vec3(.10, .62, .85), vec3(1., .42, .12), smoothstep(.12, .4, y)) * bal * 2.6; c += vec3(.03, .2, .28) * (smoothstep(.006, .0, abs(y - .4)) + smoothstep(.003, .0, y)); c += vec3(.012, .035, .045) * (1. + .5 * wert(u * 300. + zeit * 40.));
      c += vec3(.9, .3, .08) * step(.94, u.y) * step(u.x, .2) * step(.02, u.x) * (.5 + .5 * step(0., sin(zeit * 5.))); c *= .8 + .2 * sin(u.y * 420.); gl_FragColor = vec4(c * ein, 1.); }` }));
  schirm.position.set(-.02, .2, -.85); schirm.rotation.order = 'YXZ'; schirm.rotation.x = .42; schirm.translateY(.068); schirm.translateZ(-.13); schirm.rotateX(-1.5708); g.add(schirm);
  regler.rotation.order = 'YXZ'; regler.position.set(.28, .2, -.85); regler.rotation.x = .42; regler.translateY(.078); regler.translateZ(.2);
  return { gruppe: g, regler, helm, schirm: schirm.material.uniforms };
}

// ---------- Schleusentor: schließt sich vor der Kamera ----------
function tor(stoff) {
  const g = new T.Group(), rahmen = new Bau(), halb = []; rahmen.stil({ f: '#30363a', tafel: .5, met: .5 });
  for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283 + .3927; rahmen.bei(Math.cos(w) * 2.35, Math.sin(w) * 2.35, 0, 0, 0, w, () => { rahmen.stil({ f: '#30363a', tafel: .5, met: .5 }); rahmen.kasten(0, 0, 0, .9, 2.1, .8, .1); rahmen.stil({ f: '#ff3a18', em: 2.2, tafel: 0, weg: .12 }); rahmen.kasten(-.46, 0, .2, .04, .9, .07); }); }
  g.add(rahmen.netz(stoff));
  for (const s of [-1, 1]) { const b = new Bau(); b.stil({ f: '#7d8483', tafel: .6, met: .45 }); b.kasten(s * 1.2, 0, 0, 2.4, 4.6, .34, .07); b.stil({ f: ORANGE, tafel: .4 }); for (let k = 0; k < 6; k++) b.kasten(s * .17, -1.95 + k * .78, -.18, .2, .36, .03, .01); b.stil({ f: DUNKEL, tafel: .3, met: .7 }); for (const y of [-1.25, 0, 1.25]) { b.kasten(s * 1.3, y, -.2, 1.7, .2, .12, .04); b.kasten(s * .62, y, -.24, .3, .42, .2, .05); } b.stil({ f: GRAU, tafel: .4, met: .6 }); for (const y of [-.62, .62]) b.kasten(s * 1.35, y, -.18, 1.5, .8, .05, .03); const m = b.netz(stoff); g.add(m); halb.push(m); }
  return { gruppe: g, stelle(k) { halb[0].position.x = -2.5 * (1 - k); halb[1].position.x = 2.5 * (1 - k); } };
}

export function draussen(renderer, planetBild) {
  const szene = new T.Scene(), stoff = huellenstoff(), all = weltall(planetBild); all.gruppe.scale.setScalar(12); all.gruppe.traverse(o => { if (o.material?.uniforms?.bild) o.material.fragmentShader = o.material.fragmentShader.replace('* 1.7;', '* .62;'); }); szene.add(all.gruppe);
  const w = { szene, all, station: station(stoff), lumen: lumen(stoff), cockpit: cockpit(stoff), tor: tor(stoff), feuer: wolke(170, 'feuer'), streifen: new Streifen(), lichter: new Lichter(), funken: wolke(420, 'funken'), gas: wolke(130, 'gas'), licht };
  w.kuehl = kuehlkreis(stoff); w.kuehl.stelle(false); w.kuehl.splitter.visible = false; w.lumen.add(w.kuehl.gruppe);
  w.station.rotation.set(0, 0, 0); szene.add(w.station, w.lumen, w.cockpit.gruppe, w.tor.gruppe, w.lichter.mesh, w.streifen.mesh, w.funken, w.gas, w.feuer); w.tor.gruppe.visible = false;
  // Trümmerfeld vor Sektor C
  const b = new Bau(), z = wuerfeln(77); for (let i = 0; i < 130; i++) { const a = z(KAPUTT[0], KAPUTT[1]), r = 74 + Math.pow(z(), 2) * 80, p = [Math.cos(a) * r, z(-1, 1) * (4 + (r - 74) * .35), Math.sin(a) * r], g = z(.2, 1) * (r < 90 ? 1.6 : 1.1); b.s.u = i * 3; b.stil({ f: z() < .5 ? WEISS : GRAU, weg: z(.1, 1), tafel: .9, met: .3 }); b.bei(...p, z(0, 6), z(0, 6), z(0, 6), () => b.kasten(0, 0, 0, g * z(.5, 2.4), g * z(.05, .4), g * z(.5, 1.8), .04)); }
  w.truemmer = b.netz(stoff); szene.add(w.truemmer);
  // Sonnenschatten
  const px = 2048, ziel = new T.WebGLRenderTarget(px, px, { depthTexture: new T.DepthTexture(px, px, T.UnsignedIntType) }), sk = new T.OrthographicCamera(-1, 1, 1, -1, 1, 600), nur = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' });
  w.schatten = (mitte, r) => {
    sk.left = sk.bottom = -r; sk.right = sk.top = r; sk.far = 300 + r * 2; sk.updateProjectionMatrix(); sk.position.copy(mitte).addScaledVector(SONNE_AUSSEN, 150 + r); sk.lookAt(mitte); sk.updateMatrixWorld();
    const aus = [all.gruppe, w.lichter.mesh, w.streifen.mesh, w.funken, w.gas, w.feuer, w.nyx?.gruppe].filter(o => o?.visible); aus.forEach(o => { o.visible = false; });
    licht.schattenBild.value = null; szene.overrideMaterial = nur; const vor = renderer.getRenderTarget(); renderer.setRenderTarget(ziel); renderer.render(szene, sk); renderer.setRenderTarget(vor); szene.overrideMaterial = null; aus.forEach(o => { o.visible = true; });
    licht.schattenBild.value = ziel.depthTexture; licht.schattenVon.value.multiplyMatrices(sk.projectionMatrix, sk.matrixWorldInverse); licht.schattenAn.value = 1; licht.schattenPx.value = 1 / px * Math.min(1, 1.4); licht.schattenWeg.value = r / px * 5;
  };
  w.lampe = (i, p, reich, r, g, bl) => { licht.lampe.value.set([p.x ?? p[0], p.y ?? p[1], p.z ?? p[2], reich], i * 4); licht.lampeFarbe.value[i].setRGB(r, g, bl); };
  w.ring = null; all.gruppe.traverse(o => { if (o.geometry?.type === 'RingGeometry') w.ring = o; });
  w.himmel = (x, y, z, gross) => { all.gruppe.scale.setScalar(gross); all.gruppe.position.set(x, y, z); };
  w.dunkel = () => { w.nyx?.aus(); all.gruppe.visible = true; w.kuehl.stelle(w.leck); w.kuehl.splitter.visible = false; w.himmel(0, 0, 0, 12); licht.lampe.value.fill(0); w.lichter.leer(); w.streifen.leer(); licht.hitze.value.set(0, 0, 0); w.feuer.userData.alter.value = -1; w.ring.visible = true; w.station.position.set(0, 0, 0); w.station.rotation.set(0, 0, 0); w.funken.userData.alter.value = w.gas.userData.alter.value = -1; licht.glut.value = 1; licht.schattenAn.value = 0; };
  w.weg = () => { szene.traverse(o => { o.geometry?.dispose(); }); ziel.dispose(); ziel.depthTexture.dispose(); };
  return w;
}
