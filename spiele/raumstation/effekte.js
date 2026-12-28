// Alles, was sich bewegt oder leuchtet: Weltall, Hologramm, Staub, Dampf, Funken und die Nachbearbeitung des Bildes.
import * as T from './three.min.js';
import { allgemein } from './material.js';

const zufall = (a, b) => a + Math.random() * (b - a);
export const RAUSCHEN = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wert(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`;

// ---------- Blick nach draußen ----------
/** lage: Quaternion, dreht den Ausblick (ohne Angabe schaut man nach -z hinaus). planet: eigener Ort und Radius */
export function weltall(planetBild, { lage = new T.Quaternion(), ort: wo = [-33, -27, -104], radius = 52 } = {}) {
  const g = new T.Group(), licht = new T.Vector3(-.62, .5, .42).normalize().applyQuaternion(lage);
  const ort = new T.Vector3(...wo).applyQuaternion(lage);
  const kugel = new T.Mesh(new T.SphereGeometry(radius, 64, 40), new T.ShaderMaterial({
    uniforms: { bild: { value: planetBild }, licht: { value: licht } },
    vertexShader: `varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform sampler2D bild; uniform vec3 licht; varying vec2 vU; varying vec3 vN, vP;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float l = dot(n, licht), r = 1. - max(dot(n, v), 0.);
        vec3 c = pow(texture2D(bild, vU).rgb, vec3(2.2)) * smoothstep(-.12, .9, l) * 1.7;
        c += vec3(.25, .62, 1.) * pow(r, 3.) * smoothstep(-.3, .5, l) * 1.6;
        gl_FragColor = vec4(c, 1.); }`,
  }));
  const achse = new T.Group(); achse.position.copy(ort); achse.rotation.set(-.62, 0, .40); achse.quaternion.premultiply(lage); achse.add(kugel);
  const dunst = new T.Mesh(new T.SphereGeometry(radius * 1.07, 64, 40), new T.ShaderMaterial({
    uniforms: { licht: { value: licht } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `varying vec3 vN, vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform vec3 licht; varying vec3 vN, vP; void main(){ vec3 n = normalize(vN), v = normalize(vP - cameraPosition);
      float r = max(dot(n, v), 0.); gl_FragColor = vec4(vec3(.22, .58, 1.) * pow(smoothstep(0., .36, r), 2.6) * smoothstep(-.45, .4, dot(n, licht)) * .9, 1.); }`,
  }));
  dunst.position.copy(ort);
  const ring = new T.Mesh(new T.RingGeometry(radius * 1.35, radius * 2.15, 128, 1), new T.ShaderMaterial({
    uniforms: { licht: { value: licht }, mitte: { value: ort }, radius: { value: radius } }, side: T.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vP; varying float vR; void main(){ vR = length(position.xy); vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform vec3 licht, mitte; uniform float radius; varying vec3 vP; varying float vR; ${RAUSCHEN}
      void main(){ float t = (vR / radius - 1.35) / .8;
        float d = .5 * wert(vec2(t * 26., 1.)) + .3 * wert(vec2(t * 90., 4.)) + .2 * wert(vec2(t * 260., 9.));
        d = smoothstep(.2, .85, d) * smoothstep(0., .08, t) * smoothstep(1., .8, t) * (1. - .85 * smoothstep(.03, .0, abs(t - .62)));
        vec3 q = vP - mitte; float s = dot(q, licht), ab = length(q - licht * s);
        float schatten = s < 0. ? smoothstep(radius * .96, radius * 1.03, ab) : 1.;
        gl_FragColor = vec4(mix(vec3(.62, .72, .78), vec3(.9, .82, .7), wert(vec2(t * 12., 7.))) * (.04 + .8 * schatten), d * .8); }`,
  }));
  ring.rotation.x = -Math.PI / 2; achse.add(ring); g.add(achse, dunst);

  const n = 1500, p = new Float32Array(n * 3), f = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = zufall(-1.5, 1.5), y = zufall(-.75, .9), band = Math.random() < .45 ? .35 + a * .3 + zufall(-.1, .1) * zufall(.2, 1.6) : y;
    new T.Vector3(Math.sin(a), band, -Math.cos(a)).multiplyScalar(400).applyQuaternion(lage).toArray(p, i * 3); f.set([Math.pow(Math.random(), 7), Math.random()], i * 2);
  }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3)); sg.setAttribute('art', new T.BufferAttribute(f, 2));
  g.add(new T.Points(sg, new T.ShaderMaterial({
    uniforms: { gr: allgemein.punkt }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec2 art; uniform float gr; varying vec3 vC; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      gl_PointSize = max(gr * (.0021 + art.x * .0032), 1.5); vC = mix(vec3(1., .78, .6), vec3(.68, .84, 1.), art.y) * (.35 + art.x * 5.); }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC * pow(max(1. - d, 0.), 2.), 1.); }`,
  })));

  // Trümmer der Station treiben vorbei
  const tr = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.ShaderMaterial({
    uniforms: { licht: { value: licht } },
    vertexShader: `varying vec3 vP; void main(){ vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform vec3 licht; varying vec3 vP; void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); gl_FragColor = vec4(vec3(.5, .52, .52) * (max(dot(n, licht), 0.) * 1.6 + .02), 1.); }`,
  }), 22);
  tr.frustumCulled = false;
  const st = Array.from({ length: 22 }, () => ({ p: new T.Vector3(zufall(-20, 24), zufall(-3, 14), zufall(-60, -20)).applyQuaternion(lage), s: new T.Vector3(zufall(.1, .9), zufall(.05, .25), zufall(.1, .5)), w: zufall(-.2, .2), a: zufall(0, 6) }));
  const o = new T.Object3D();
  g.add(tr);
  return { gruppe: g, takt(t) {
    kugel.rotation.y = 2.2 + t * .002;
    st.forEach((q, i) => { o.position.copy(q.p); o.position.x += Math.sin(t * .02 + q.a) * 2; o.rotation.set(q.a + t * q.w, q.a * 2 + t * q.w * .7, 0); o.scale.copy(q.s); o.updateMatrix(); tr.setMatrixAt(i, o.matrix); });
    tr.instanceMatrix.needsUpdate = true;
  } };
}

export function fensterglas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 400; const g = c.getContext('2d');
  const z = zufall;
  for (let i = 0; i < 240; i++) {                // Schlieren und Beschlag am Rand
    const x = z(0, 1024), y = Math.random() < .5 ? z(330, 400) : z(0, 60), r = z(20, 80), q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(190,215,230,.05)'); q.addColorStop(1, 'rgba(190,215,230,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.translate(655, 150); g.lineCap = 'round';     // Einschlag mit Sprüngen
  for (let i = 0; i < 17; i++) {
    let a = i / 17 * 6.28 + z(-.1, .1), x = 0, y = 0, l = z(30, 95); g.beginPath(); g.moveTo(0, 0);
    for (let k = 0; k < 6; k++) { a += z(-.22, .22); x += Math.cos(a) * l / 6; y += Math.sin(a) * l / 6; g.lineTo(x, y); }
    g.strokeStyle = `rgba(225,240,250,${z(.35, .8)})`; g.lineWidth = z(.6, 1.6); g.stroke();
  }
  for (const r of [9, 19, 33]) { g.beginPath(); for (let i = 0; i <= 17; i++) { const a = i / 17 * 6.28, q = r * z(.8, 1.2); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.strokeStyle = 'rgba(225,240,250,.45)'; g.lineWidth = 1; g.stroke(); }
  g.fillStyle = 'rgba(235,245,250,.75)'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(9.4, 2.9), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .75 }));
  m.position.set(0, 2.5, -9.12); return m;
}

// ---------- Hologramm der Station ----------
export function hologramm() {
  const g = new T.Group(), p = [], a = [];
  const linie = (x, y, art) => { p.push(...x, ...y); a.push(art, art); };
  const kreis = (r, y, n, art, von = 0, bis = 6.2832) => { for (let i = 0; i < n; i++) { const u = von + (bis - von) * i / n, v = von + (bis - von) * (i + 1) / n; linie([Math.cos(u) * r, y, Math.sin(u) * r], [Math.cos(v) * r, y, Math.sin(v) * r], art); } };
  const N = 48;
  for (const [r, y] of [[.62, .035], [.62, -.035], [.52, .035], [.52, -.035]]) kreis(r, y, N, 0);
  for (let i = 0; i < N; i++) { const w = i / N * 6.2832, c = Math.cos(w), s = Math.sin(w); linie([c * .62, .035, s * .62], [c * .62, -.035, s * .62], 0); linie([c * .52, .035, s * .52], [c * .62, .035, s * .62], 0); }
  for (let i = 0; i < 6; i++) { const w = i / 6 * 6.2832; for (const d of [-.02, .02]) for (const y of [-.02, .02]) linie([Math.cos(w + d * 6) * .1, y, Math.sin(w + d * 6) * .1], [Math.cos(w + d) * .52, y, Math.sin(w + d) * .52], 0); }
  for (const [r, y] of [[.06, .42], [.1, .3], [.1, .12], [.13, .04], [.13, -.08], [.08, -.16], [.08, -.36], [.03, -.44]]) kreis(r, y, 14, 0);
  const pr = [[.06, .42], [.1, .3], [.1, .12], [.13, .04], [.13, -.08], [.08, -.16], [.08, -.36], [.03, -.44]];
  for (let i = 0; i < 14; i++) { const w = i / 14 * 6.2832, c = Math.cos(w), s = Math.sin(w); for (let k = 1; k < pr.length; k++) linie([c * pr[k - 1][0], pr[k - 1][1], s * pr[k - 1][0]], [c * pr[k][0], pr[k][1], s * pr[k][0]], 0); }
  for (const s of [-1, 1]) for (let k = 0; k <= 5; k++) { const x = s * (.16 + k * .07); linie([x, .34, -.09], [x, .34, .09], 0); if (k < 5) for (const z of [-.09, 0, .09]) linie([x, .34, z], [x + s * .07, .34, z], 0); }
  for (const r of [.5, .55, .59, .64]) for (const y of [.05, -.05]) kreis(r, y, 10, 1, .35, 1.25);    // Sektor C: verloren
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); b.setAttribute('art', new T.BufferAttribute(new Float32Array(a), 1));
  const modell = new T.LineSegments(b, new T.ShaderMaterial({
    uniforms: { zeit: allgemein.zeit }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float art; uniform float zeit; varying float vA, vY; void main(){ vA = art; vec3 q = position; float s = step(.985, fract(sin(floor(zeit * 9.)) * 731.3)); q.x += s * .05 * sin(q.y * 60.);
      vec4 w = modelMatrix * vec4(q, 1.); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float zeit; varying float vA, vY; void main(){ float l = .55 + .45 * smoothstep(.2, 1., fract(vY * 1.6 - zeit * .35));
      vec3 c = vA > .5 ? vec3(1.6, .22, .1) * (.6 + .6 * sin(zeit * 4.)) + .15 : vec3(.16, .75, 1.); gl_FragColor = vec4(c * l * .95 * (.94 + .06 * sin(zeit * 61.)), 1.); }`,
  }));
  modell.rotation.z = .22;
  const kegel = new T.Mesh(new T.CylinderGeometry(.8, .28, .95, 40, 1, true), new T.ShaderMaterial({
    uniforms: { zeit: allgemein.zeit }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `varying float vH; varying vec3 vN, vV; void main(){ vH = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float zeit; varying float vH; varying vec3 vN, vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV)));
      gl_FragColor = vec4(vec3(.1, .55, .8) * pow(1. - vH, 1.8) * f * (.16 + .03 * sin(vH * 90. - zeit * 5.)), 1.); }`,
  }));
  kegel.position.y = -.12;
  g.add(modell, kegel); return { gruppe: g, takt(t) { modell.rotation.y = t * .16; } };
}

// ---------- Teilchen ----------
export function punkte(n, felder, vertex, fragment, extra = {}) {
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  for (const [k, [g, f]] of Object.entries(felder)) { const a = new Float32Array(n * g); for (let i = 0; i < n; i++) a.set(f(i), i * g); b.setAttribute(k, new T.BufferAttribute(a, g)); }
  const m = new T.Points(b, new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit, gr: allgemein.punkt, flackern: allgemein.flackern, ...extra }, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  m.frustumCulled = false; return m;
}
// Lichtsäulen eines Raums (STRAHLEN in der Raumdatei): bis zu fünf Rechtecke in einer Ebene, durch die Licht schräg einfällt.
// achse 'z': Fenster in einer Stirnwand, achse 'y': Deckenlicht. Gerechnet wird immer mit der Lichtachse als z.
const saeulen = { felder: { value: Array.from({ length: 5 }, () => new T.Vector4()) }, richtung: { value: new T.Vector3(0, 0, 1) }, bereich: { value: new T.Vector3() }, liegt: { value: 0 }, sfarbe: { value: new T.Vector3() } };
function saeulenEinstellen(s) {
  const y = s?.achse === 'y', d = s?.richtung || [0, 0, 1];
  saeulen.felder.value.forEach((v, i) => { const f = s?.felder[i]; f ? v.set(...f) : v.set(0, 0, 0, 0); });
  saeulen.liegt.value = y ? 1 : 0; saeulen.richtung.value.set(d[0], y ? d[2] : d[1], y ? d[1] : d[2]); saeulen.bereich.value.set(s?.ebene ?? 0, ...(s?.bereich || [0, 0]));
  saeulen.sfarbe.value.set(...(s?.farbe || [0, 0, 0])).multiplyScalar(s?.staerke ?? 1);
}
const SAEULEN = `uniform vec4 felder[5]; uniform vec3 richtung, bereich, sfarbe; uniform float liegt;
vec3 lage(vec3 v){ return liegt > .5 ? v.xzy : v; }`;

export const staub = (g, hoehe) => { const n = Math.min(900, Math.round(420 * Math.sqrt((g[1] - g[0]) * (g[3] - g[2]) * hoehe / 800)) + 60); return punkte(n, { sa: [4, () => [zufall(g[0], g[1]), zufall(.1, hoehe - .2), zufall(g[2], g[3]), Math.random()]] }, `
  attribute vec4 sa; uniform float zeit, gr; varying float vA; ${SAEULEN}
  float strahl(vec3 w){ vec3 p = lage(w); if (p.z < min(bereich.y, bereich.z) || p.z > max(bereich.y, bereich.z)) return 0.; vec2 q = p.xy - richtung.xy / richtung.z * (p.z - bereich.x); float r = 0.;
    for (int i = 0; i < 5; i++) { vec4 f = felder[i]; vec2 a = min(q - f.xz, f.yw - q); r = max(r, smoothstep(0., .12, min(a.x, a.y))); } return r; }
  void main(){ vec3 p = sa.xyz; float t = zeit * .06; p += vec3(sin(t * 1.7 + sa.w * 40.), sin(t * 1.1 + sa.w * 70.), cos(t * 1.4 + sa.w * 90.)) * .35;
    vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(gr * (.004 + .005 * sa.w) / -v.z, 1., gr * .012);
    vA = (.05 + 1.5 * strahl(p)) * smoothstep(.25, .9, -v.z) * (.55 + .45 * sin(zeit * .8 + sa.w * 50.)); }`,
  `varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .95, .86) * vA * pow(max(1. - d, 0.), 1.5) * .6, 1.); }`, saeulen); };

/** userData.kraft.value (0 bis 1) drosselt den Strahl */
export function dampf(ort) {
  const kraft = { value: 1 }, m = punkte(34, { sa: [4, i => [i / 34, Math.random(), Math.random(), Math.random()]] }, `
  attribute vec4 sa; uniform float zeit, gr, kraft; varying float vA, vW; varying vec2 vS;
  void main(){ float l = fract(sa.x + zeit * .42), d = l * (1.1 + .5 * sa.y); float stoss = .45 + .55 * smoothstep(-.4, .5, sin(zeit * .9) + .4 * sin(zeit * 2.3));
    vec3 p = position + vec3(d * .55 + (sa.z - .5) * d * .5, -d * .62 + d * d * .55, (sa.w - .5) * d * .6);
    vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(gr * (.07 + l * .62) / -v.z, gr * .7);
    vA = (1. - l) * smoothstep(0., .06, l) * stoss * kraft * smoothstep(.3, 1.2, -v.z); vW = sa.y * 6. + l * 1.5; vS = sa.zw * 9.; }`,
  `varying float vA, vW; varying vec2 vS; ${RAUSCHEN} void main(){ vec2 u = gl_PointCoord - .5; float r = length(u) * 2., c = cos(vW), s = sin(vW); u = mat2(c, -s, s, c) * u;
    float n = wert(u * 5. + vS) * .65 + wert(u * 11. + vS) * .35; gl_FragColor = vec4(vec3(.62, .74, .8) * smoothstep(1., .1, r) * smoothstep(.25, .8, n) * vA * .10, 1.); }`, { kraft });
  m.position.set(...ort); m.userData.kraft = kraft; return m;
}

export function funken(ort) {
  const u = { alter: { value: 9 }, saat: { value: 0 } };
  const m = punkte(46, { sa: [4, () => [Math.random(), Math.random(), Math.random(), Math.random()]] }, `
  attribute vec4 sa; uniform float alter, gr, saat; varying float vA;
  void main(){ vec4 r = fract(sa + saat * vec4(.37, .71, .13, .59)); float t = max(alter - r.w * .18, 0.), a = r.x * 6.283;
    vec3 v0 = vec3(cos(a) * (.4 + r.y * 1.5), r.z * 1.6 - .5, sin(a) * (.4 + r.y * 1.5)), p = position + v0 * t + vec3(0., -4.6, 0.) * t * t;
    float boden = .02 - (modelMatrix * vec4(position, 1.)).y; if (p.y < boden) p.y = boden + abs(sin(t * 14.)) * .08 * max(1. - t, 0.);
    vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(gr * .02 / -v.z, 1.5, 12.); vA = smoothstep(.55 + r.y * .8, .1, t) * step(.0001, t); }`,
  `varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(9., 4.2, 1.4) * vA * pow(max(1. - d, 0.), 2.), 1.); }`, u);
  m.position.set(...ort);
  return { mesh: m, zuenden() { u.alter.value = 0; u.saat.value = Math.random() * 10; }, takt(dt) { u.alter.value += dt; m.visible = u.alter.value < 1.8; } };
}

// ---------- Nachbearbeitung: Lichtstrahlen im Staub, Überstrahlen, Farbstimmung ----------
export class Nachbearbeitung {
  constructor(renderer) {
    this.r = renderer; this.szene = new T.Scene(); this.kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.szene.add(this.quad);
    const v = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const m = (u, f, e = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: f, depthTest: false, depthWrite: false, blending: T.NoBlending, ...e });
    this.ab = m({ b: { value: null }, px: { value: new T.Vector2() }, erst: { value: 0 } }, `uniform sampler2D b; uniform vec2 px; uniform float erst; varying vec2 vU;
      vec3 h(vec2 o){ vec3 c = min(texture2D(b, vU + o * px).rgb, vec3(24.)); if (erst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.75, 2.2, l) / (1. + l * .06); } return c; }
      void main(){ gl_FragColor = vec4(h(vec2(0.)) * .5 + (h(vec2(1.)) + h(vec2(-1.)) + h(vec2(1., -1.)) + h(vec2(-1., 1.))) * .125, 1.); }`);
    this.auf = m({ b: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }, `uniform sampler2D b; uniform vec2 px; uniform float k; varying vec2 vU;
      vec3 h(float x, float y){ return texture2D(b, vU + vec2(x, y) * px).rgb; }
      void main(){ gl_FragColor = vec4((h(-2., 0.) + h(2., 0.) + h(0., 2.) + h(0., -2.) + 2. * (h(-1., 1.) + h(1., 1.) + h(1., -1.) + h(-1., -1.))) / 12. * k, 1.); }`, { blending: T.AdditiveBlending, transparent: true });
    this.ende = m({ b: { value: null }, tiefe: { value: null }, glanz: { value: null }, zurueck: { value: new T.Matrix4() }, auge: { value: new T.Vector3() }, zeit: allgemein.zeit, ...saeulen, strom: allgemein.strom, draussen: allgemein.draussen, dunst: { value: new T.Vector4(.035, .06, .075, .0055) }, weite: { value: 40 }, belichtung: { value: 2 }, blende: { value: 1 }, hell: { value: 1 }, seite: { value: 1 }, film: { value: 0 }, weit: { value: null } }, `
      uniform sampler2D b, glanz; uniform highp sampler2D tiefe; uniform mat4 zurueck; uniform vec3 auge; uniform vec4 dunst; uniform float zeit, blende, hell, seite, belichtung, strom, draussen, weite, film; uniform sampler2D weit; varying vec2 vU; ${RAUSCHEN} ${SAEULEN}
      // Weglänge des Blicks durch die schräge Lichtsäule einer Fensterscheibe
      float saeule(vec3 o, vec3 d, float l, vec4 w){ vec3 a = (vec3(w.xz, bereich.y) - o) / d, c = (vec3(w.yw, bereich.z) - o) / d, n = min(a, c), f = max(a, c);
        return max(min(min(f.x, f.y), min(f.z, l)) - max(max(n.x, n.y), max(n.z, 0.)), 0.); }
      vec3 aces(vec3 x){ x = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * x; x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081);
        return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * x, 0., 1.); }
      void main(){
        vec2 m = vU - .5; float rand = dot(m, m);
        vec3 c = vec3(texture2D(b, vU + m * rand * .010).r, texture2D(b, vU).g, texture2D(b, vU - m * rand * .010).b);
        float tz = texture2D(tiefe, vU).r, drin = 1. - .85 * step(.9995, tz); vec4 w = zurueck * vec4(vec3(vU, min(tz, .9995)) * 2. - 1., 1.); vec3 ziel = w.xyz / w.w, d = ziel - auge; float l = length(d); d /= l; l = min(l, weite); d *= l; ziel = auge + d;
        float s = 0.;
        if (sfarbe.x + sfarbe.y + sfarbe.z > 0.) {
          vec2 k = richtung.xy / richtung.z; vec3 au = lage(auge), zi = lage(ziel), o = vec3(au.xy - k * (au.z - bereich.x), au.z), e = vec3(zi.xy - k * (zi.z - bereich.x), zi.z), q = (e - o) / max(l, .001); q += step(abs(q), vec3(1e-5)) * 1e-5;
          for (int i = 0; i < 5; i++) if (felder[i].y > felder[i].x) s += saeule(o, q, l, felder[i]);
        }
        vec3 mitte = auge + d * .5; float n = wert(mitte.xy * 1.3 + zeit * .05) * .5 + wert(mitte.zy * 2.1 - zeit * .04) * .5;
        float phase = .5 + .35 * pow(max(dot(lage(d / l), -normalize(richtung)), 0.), 3.);
        c += sfarbe * strom * s * drin * (.45 + .9 * n) * phase * .030;
        c = mix(c, dunst.rgb * mix(strom, 1., draussen), (1. - exp(-l * dunst.w)) * drin);      // leichter Dunst
        c += texture2D(glanz, vU).rgb * .085;
        if (film > 0.) {      // Zwischenszenen: anamorphotische Lichtstreifen und warmer Lichthof um helle Stellen
          vec3 st = vec3(0.); for (float i = -7.; i <= 7.; i++) { float q = i / 7.; st += max(texture2D(weit, vU + vec2(q * abs(q) * .34, 0.)).rgb - .25, 0.) * (1. - abs(q)); }
          c += film * (st / 7. * vec3(.10, .22, .42) * .10 + texture2D(weit, vU).rgb * vec3(1., .42, .2) * .012); }
        c = aces(c * belichtung);
        c = pow(c, vec3(1. / 2.2 / hell)); float g = dot(c, vec3(.3, .55, .15));
        c = mix(vec3(g), c, 1.06); c += (vec3(-.006, .006, .014) * (1. - g) + vec3(.012, .004, -.012) * g);
        c *= 1. - rand * .42 * min(seite, 1.2) / 1.2;
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy + floor(fract(zeit) * 24.) * 5.588, vec2(.06711056, .00583715)))) - .5) * (.014 + film * .022 * (1. - g * .6)); if (film > 0.) c = mix(c, c * c * (3. - 2. * c), .22 * film);
        gl_FragColor = vec4(c * blende, 1.); }`);
    this.stufen = [];
  }
  /** Lichtsäulen, Dunst und Belichtung des Raums */
  raum(kopf) { saeulenEinstellen(kopf.strahlen); const u = this.ende.uniforms; u.dunst.value.fromArray(kopf.dunst); u.belichtung.value = kopf.belichtung; u.weite.value = kopf.weite || 40; }
  set blende(v) { this.ende.uniforms.blende.value = v; } get blende() { return this.ende.uniforms.blende.value; }
  groesse(b, h, proben) {
    this.bild?.dispose(); this.bild?.depthTexture?.dispose(); this.stufen.forEach(s => s.dispose());
    this.bild = new T.WebGLRenderTarget(b, h, { type: T.HalfFloatType, samples: proben, depthTexture: new T.DepthTexture(b, h, T.UnsignedIntType) });
    this.stufen = []; for (let i = 0, x = b, y = h; i < 6; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); this.stufen.push(new T.WebGLRenderTarget(x, y, { type: T.HalfFloatType, depthBuffer: false })); }
    this.ende.uniforms.seite.value = b / h;
  }
  lauf(mat, ziel) { this.quad.material = mat; this.r.setRenderTarget(ziel); this.r.render(this.szene, this.kam); }
  zeichne(szene, kamera) {
    const r = this.r; r.setRenderTarget(this.bild); r.render(szene, kamera); r.autoClear = false;
    const vor = this.optik ? this.optik.anwenden(this, kamera) : this.bild; let q = vor;   // Tiefenschärfe der Zwischenszenen
    this.stufen.forEach((s, i) => { this.ab.uniforms.b.value = q.texture; this.ab.uniforms.px.value.set(1 / q.width, 1 / q.height); this.ab.uniforms.erst.value = i ? 0 : 1; this.lauf(this.ab, s); q = s; });
    for (let i = this.stufen.length - 1; i > 0; i--) { const a = this.stufen[i]; this.auf.uniforms.b.value = a.texture; this.auf.uniforms.px.value.set(.5 / a.width, .5 / a.height); this.lauf(this.auf, this.stufen[i - 1]); }
    const u = this.ende.uniforms; u.b.value = vor.texture; u.tiefe.value = this.bild.depthTexture; u.glanz.value = this.stufen[0].texture; u.weit.value = this.stufen[2].texture; u.auge.value.copy(kamera.position);
    u.zurueck.value.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse).invert();
    this.lauf(this.ende, null); r.autoClear = true;
  }
}

// ---------- Dunkles Wasser: spiegelt die Umgebung, kleine Wellen ----------
export function wasser(radius, farbe = '#0a1a18') {
  const m = new T.ShaderMaterial({
    uniforms: { zeit: allgemein.zeit, strom: allgemein.strom, farbe: { value: new T.Color(farbe) }, licht: { value: new T.Vector3(-.3, .86, -.42).normalize() } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform float zeit, strom; uniform vec3 farbe, licht; varying vec3 vP; ${RAUSCHEN}
      float h(vec2 p){ return wert(p * 2.3 + zeit * .21) * .5 + wert(p * 5.1 - zeit * .27) * .28 + wert(p * 12. + zeit * .5) * .1; }
      void main(){ vec2 p = vP.xz; float a = h(p); vec3 n = normalize(vec3(a - h(p + vec2(.04, 0.)), .32, a - h(p + vec2(0., .04)))), v = normalize(cameraPosition - vP), r = reflect(-v, n);
        float f = .04 + .96 * pow(1. - max(dot(n, v), 0.), 5.); float rippe = smoothstep(.08, .0, abs(fract(r.x * 2.2) - .5) - .38) * .5 + .5;
        vec3 himmel = mix(vec3(.05, .09, .10), vec3(.42, .72, .86), smoothstep(.1, .95, r.y)) * rippe * .8 + vec3(1., .97, .9) * pow(max(dot(r, licht), 0.), 180.) * 5.;
        gl_FragColor = vec4(farbe * .6 + himmel * f * strom * 1.4, .82 + .18 * f); }`,
  });
  const w = new T.Mesh(new T.CircleGeometry(radius, 48), m); w.rotation.x = -Math.PI / 2; w.renderOrder = 1; return w;
}
