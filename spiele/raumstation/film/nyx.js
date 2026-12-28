// Nyx IV von unten, für Anflug und Notlandung: Eislandschaft mit Schleifspur, Himmel mit Ringen, Wolken, Schneestaub, Schneetreiben.
// Hängt in der Außenwelt (draussen.js). Metermaß, Boden um y = NYX.y, Landebahn entlang z bei x = 0. Alles hängt nur von übergebenen Werten ab.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { wuerfeln } from './bau.js';
import { licht } from './draussen.js';

export const NYX = new T.Vector3(0, -3000, 0);
const RAUSCH = `
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float w2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float f2(vec2 p){ float a = 0., g = .5; for (int i = 0; i < 5; i++) { a += g * w2(p); p = mat2(.8, .6, -.6, .8) * p * 2.03 + 7.1; g *= .5; } return a; }`;
const HIMMEL = `uniform vec3 sonne; uniform float dicht; uniform vec4 brand;
vec3 himmel(vec3 d){ float h = max(d.y, 0.), s = max(dot(d, sonne), 0.); vec3 c = mix(vec3(.30, .42, .52), vec3(.035, .085, .15), pow(h, .42)); c += vec3(1., .70, .44) * (pow(s, 7.) * .30 + pow(s, 90.) * .8);
  if (brand.w > 0.) { float a = max(dot(normalize(vec3(d.x, 0., d.z)), brand.xyz), 0.); c += brand.w * (vec3(1.9, .85, .32) * pow(a, 14.) * exp(-h * 7.) + vec3(5., 3.4, 2.) * pow(a, 160.) * exp(-h * 22.)); }
  vec3 n = normalize(vec3(.42, .55, .34)); float r = abs(dot(d, n) - .30); c += vec3(.34, .38, .42) * smoothstep(.055, .0, r) * (.55 + .45 * sin(r * 900.) * sin(r * 370.)) * smoothstep(.02, .3, h) * .55;
  vec2 q = d.xz / (d.y + .16); float w = smoothstep(.40, .78, f2(q * 1.3 + 3.)); return mix(c, vec3(.23, .29, .35) + vec3(.42, .30, .20) * pow(s, 4.), w * .75 * smoothstep(0., .1, d.y)); }
vec3 nebel(vec3 c, vec3 d, float l){ return mix(himmel(normalize(vec3(d.x, max(d.y, 0.) * .35 + .015, d.z))), c, exp(-l * dicht)); }`;

/** Geländehöhe über dem Landestreifen: Eisrippen links und rechts, dahinter Grate */
const zz = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const rau = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (zz(i, j) * (1 - a) + zz(i + 1, j) * a) * (1 - b) + (zz(i, j + 1) * (1 - a) + zz(i + 1, j + 1) * a) * b; };
const kamm = (x, y) => 1 - Math.abs(rau(x, y) * 2 - 1);
export function hoehe(x, z) { const a = Math.abs(x + 9 * Math.sin(z * .011)), rand = Math.max(0, Math.min(1, (a - 16) / 120)), fern = Math.min(1, Math.max(0, (Math.hypot(x, z) - 380) / 1100)); return rau(x * .02, z * .02) * 1.6 + rau(x * .11, z * .11) * .45 * Math.min(1, a / 9) + rand * (Math.pow(kamm(x * .013 + 5, z * .009), 2.2) * 40 + kamm(x * .05, z * .041) * 9) + fern * fern * Math.pow(kamm(x * .0021 + 2, z * .0021), 1.6) * 330; }

export function nyx() {
  const g = new T.Group(), z = wuerfeln(6021), u = { sonne: { value: new T.Vector3(-.55, .17, -.82).normalize() }, dicht: { value: .0011 }, spur: { value: new T.Vector2(1e5, 1e5) }, zeit: allgemein.zeit, wolke: { value: 0 }, fahrt: { value: 0 }, brand: { value: new T.Vector4(0, 0, -1, 0) } }; g.position.copy(NYX);
  // Boden: dicht am Streifen, weit draußen grob
  const N = 300, P = new Float32Array((N + 1) ** 2 * 3), ix = [], ab = k => Math.sign(k) * (Math.abs(k) * 150 + Math.pow(Math.abs(k), 4) * 2600);
  for (let j = 0, o = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = ab(i / N * 2 - 1), zk = ab(j / N * 2 - 1) * 1.15; P[o++] = x; P[o++] = hoehe(x, zk); P[o++] = zk; if (i < N && j < N) { const a = j * (N + 1) + i; ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(P, 3)); bg.setIndex(ix); bg.computeVertexNormals();
  const boden = new T.Mesh(bg, new T.ShaderMaterial({ uniforms: { ...u, lampe: licht.lampe, lampeFarbe: licht.lampeFarbe }, side: T.DoubleSide,
    vertexShader: `uniform vec2 spur; varying vec3 vP, vN; varying float vS; ${RAUSCH} void main(){ vec3 p = position; float s = smoothstep(spur.x - 2., spur.x + 4., p.z) * (1. - smoothstep(spur.y - 30., spur.y, p.z)), b = abs(p.x); vS = s; p.y += s * (-1.5 * smoothstep(4.2, 2.2, b) + 1.5 * smoothstep(3., 4.6, b) * smoothstep(7.5, 5., b) * (.5 + w2(p.xz * .6))); vN = normal; vec4 q = modelMatrix * vec4(p, 1.); vP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`,
    fragmentShader: `uniform vec4 lampe[4]; uniform vec3 lampeFarbe[4]; varying vec3 vP, vN; varying float vS; ${RAUSCH} ${HIMMEL}
      void main(){ vec3 d = vP - cameraPosition; float l = length(d); d /= l; vec2 p = vP.xz; float nah = exp(-l * .02), e = .25 + l * .004; vec3 n = normalize(vN);
        float a = f2(p * vec2(.55, .16)), ax = f2((p + vec2(e, 0.)) * vec2(.55, .16)), az = f2((p + vec2(0., e)) * vec2(.55, .16)); n = normalize(n + vec3(a - ax, 0., a - az) / e * (.9 * exp(-l * .004)) + (vec3(w2(p * 9.), .5, w2(p * 9. + 31.)) - .5) * .35 * nah);
        float steil = smoothstep(.80, .55, normalize(vN).y), graben = vS * smoothstep(4.4, 2.6, abs(p.x)), eis = clamp(steil + graben + smoothstep(.60, .72, a) * .55, 0., 1.);
        float c0; vec3 alb = mix(vec3(.74, .80, .86), mix(vec3(.10, .26, .36), vec3(.30, .50, .60), f2(vP.xz * .9 + vP.y * 2.3)), eis); c0 = max(dot(n, normalize(brand.xyz + vec3(0., .25, 0.))), 0.) * brand.w; float riss = 1. - smoothstep(.0, .025, abs(f2(p * .21) - .5)); alb = mix(alb, vec3(.03, .10, .15), riss * eis * .8); alb = mix(alb, vec3(.035, .035, .04), graben * smoothstep(.45, .7, w2(p * vec2(2.2, .35))) * .8);
        float s = max(dot(n, sonne), 0.); vec3 c = alb * (s * vec3(2.1, 1.45, .95) + mix(vec3(.10, .16, .22), vec3(.24, .36, .48), n.y * .5 + .5) * 1.15 + c0 * vec3(2.6, 1.2, .5)); vec3 h = normalize(sonne - d); c += vec3(1.6, 1.1, .7) * pow(max(dot(n, h), 0.), mix(24., 160., eis)) * mix(.10, .9, eis); c += himmel(reflect(d, n)) * pow(1. - max(dot(-d, n), 0.), 5.) * eis * .8;
        c += vec3(1.8, 1.5, 1.2) * step(.9965, h2(floor(p * 34.))) * nah * s;
        for (int i = 0; i < 4; i++) { if (lampe[i].w <= 0.) continue; vec3 q = lampe[i].xyz - vP; float d2 = dot(q, q); c += alb * lampeFarbe[i] * .3 * max(dot(n, q) / sqrt(d2), 0.) * pow(clamp(1. - d2 / (lampe[i].w * lampe[i].w), 0., 1.), 2.) / (d2 + .4); }
        gl_FragColor = vec4(nebel(c, d, l) * .5, 1.); }` })); boden.frustumCulled = false; g.add(boden);
  // Himmel, darin auch das Innere der Wolken (wolke 0..1) beim Sturz
  const dom = new T.Mesh(new T.SphereGeometry(6000, 48, 32), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; gl_Position.z *= .99999; }',
    fragmentShader: `uniform float wolke, fahrt; varying vec3 vD; ${RAUSCH} ${HIMMEL} void main(){ vec3 d = normalize(vD), c = himmel(d);
      if (wolke > 0.) { float w = atan(d.x, -d.z + .0001), r = acos(clamp(-(d.z * .94 + d.y * .34), -1., 1.)); vec2 q = vec2(atan(d.y + .34, d.x) * 2.6, .55 / (r + .12)); float n = f2(vec2(q.x * 1.6, q.y * 2.2 - fahrt * .9)) * .6 + f2(vec2(q.x * 5., q.y * 1.1 - fahrt * 2.1)) * .4; vec3 k = mix(vec3(.045, .075, .11), vec3(.42, .50, .56), smoothstep(.28, .74, n)); k += vec3(.5, .33, .2) * pow(max(dot(d, sonne), 0.), 3.) * .5; c = mix(c, k, wolke * smoothstep(.0, .25, n + wolke - .55)); }
      gl_FragColor = vec4(c * .5, 1.); }` })); dom.frustumCulled = false; dom.renderOrder = -5; g.add(dom);
  // Schneestaub: deckende Schwaden. ort, richtung, alter wie bei den Wolken in draussen.js
  const M = 260, sa = new Float32Array(M * 4); for (let i = 0; i < M * 4; i++) sa[i] = z(); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array(M * 3), 3)); sg.setAttribute('sa', new T.BufferAttribute(sa, 4));
  const S = { alter: { value: -1 }, gr: allgemein.punkt, von: { value: new T.Vector3() }, bis: { value: new T.Vector3() }, dauer: { value: 4 }, gross: { value: 3 }, wurf: { value: 7 }, farbe: { value: new T.Color(.62, .70, .78) }, deckt: { value: .5 }, quer: { value: 1 } };
  const staub = new T.Points(sg, new T.ShaderMaterial({ uniforms: S, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 sa; uniform float alter, gr, dauer, gross, wurf, quer; uniform vec3 von, bis; varying float vA; varying vec3 vS; void main(){ float st = sa.w * dauer, t = alter - st, le = 1.2 + sa.z * 2.6, l = t / le; vec3 o = mix(von, bis, sa.w); float s = sa.x < .5 ? -1. : 1.; vec3 v = vec3(s * (.25 + sa.y) * quer, .25 + .9 * fract(sa.x * 7.), (sa.z - .5) * .7) * wurf; vec3 p = o + v * (1. - exp(-t * 1.5)) / 1.5 - vec3(0., .9 * t * t, 0.); p.y = max(p.y, o.y - .3);
      vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(gr * gross * (.35 + l * 1.9) / max(-q.z, .3), 1., 900.); vA = t < 0. || l > 1. ? 0. : smoothstep(0., .08, l) * (1. - l) * smoothstep(.6, 3., -q.z); vS = vec3(sa.xy * 9., sa.z); if (vA <= 0.) gl_Position = vec4(9.); }`,
    fragmentShader: `uniform vec3 farbe; uniform float deckt; varying float vA; varying vec3 vS; ${RAUSCH} void main(){ vec2 k = gl_PointCoord - .5; float d = length(k) * 2., w = vS.x, c = cos(w), s = sin(w); vec2 q = mat2(c, -s, s, c) * k; float n = f2(q * 3.4 + vS.xy), a = smoothstep(1., .15, d + (n - .5) * 1.3); vec3 f = farbe * (.55 + .75 * (n * .6 + .4 * (.5 - k.y))); gl_FragColor = vec4(f * .5, a * vA * deckt); }` })); staub.frustumCulled = false; staub.renderOrder = 7; staub.userData = S; g.add(staub);
  // Rauchfahne aus demselben Stoff
  const rauch = new T.Points(sg, staub.material.clone()); rauch.material.uniforms = { ...S, alter: { value: -1 }, von: { value: new T.Vector3() }, bis: { value: new T.Vector3() }, dauer: { value: 4 }, gross: { value: 4 }, wurf: { value: 1.6 }, farbe: { value: new T.Color(.05, .05, .055) }, deckt: { value: .55 }, quer: { value: .5 } }; rauch.frustumCulled = false; rauch.renderOrder = 6; rauch.userData = rauch.material.uniforms; g.add(rauch);
  // Schneetreiben um die Kamera
  const K = 900, fa = new Float32Array(K * 3); for (let i = 0; i < K * 3; i++) fa[i] = z(); const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fa, 3)); const F = { zeit: allgemein.zeit, gr: allgemein.punkt, wind: { value: new T.Vector3(5, -1.3, 2) }, menge: { value: 1 }, t: { value: 0 } };
  const schnee = new T.Points(fg, new T.ShaderMaterial({ uniforms: F, transparent: true, depthWrite: false, vertexShader: 'uniform float gr, t, menge; uniform vec3 wind; varying float vA; void main(){ vec3 b = vec3(16., 9., 16.), p = position * b + wind * t * (.7 + .6 * fract(position.x * 71.)) + .3 * sin(t * 1.7 + position.yzx * 40.); p = mod(p - cameraPosition, b) - b * .5; vec4 q = viewMatrix * vec4(p + cameraPosition, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(gr * .022 / max(-q.z, .2), 1.2, 26.); vA = step(fract(position.z * 91.), menge) * smoothstep(.2, 1.2, -q.z) * .75; }', fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.42, .47, .52), vA * smoothstep(1., .2, d)); }' })); schnee.frustumCulled = false; schnee.renderOrder = 8; schnee.userData = F; g.add(schnee);
  const sonneVor = licht.sonne.value, vor = { f: licht.sonneFarbe.value.clone(), p: licht.planetFarbe.value.clone(), r: licht.planetRichtung.value.clone() }; g.visible = false;
  return { gruppe: g, u, staub: S, rauch: rauch.userData, schnee: F, boden,
    /** Einschalten: Licht der Hüllen kommt jetzt vom Himmel über Nyx */
    an(t, { schnee: s = 1, dicht = .0011 } = {}) { g.visible = true; licht.sonne.value = u.sonne.value; licht.sonneFarbe.value.setRGB(1.15, .80, .52); licht.planetFarbe.value.setRGB(.13, .19, .25); licht.planetRichtung.value.set(0, 1, 0); u.dicht.value = dicht; u.wolke.value = 0; u.spur.value.set(1e5, 1e5); u.brand.value.w = 0; S.alter.value = rauch.userData.alter.value = -1; F.t.value = t; F.menge.value = s; schnee.visible = s > 0; },
    aus() { g.visible = false; licht.sonne.value = sonneVor; licht.sonneFarbe.value.copy(vor.f); licht.planetFarbe.value.copy(vor.p); licht.planetRichtung.value.copy(vor.r); } };
}
