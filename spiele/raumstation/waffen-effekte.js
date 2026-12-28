// Was beim Schießen und Sprengen entsteht: Funken, Rauch, Feuer, Splitter, Einschusslöcher, Mündungsfeuer.
import * as T from './three.min.js';
import { allgemein } from './material.js';

const z = (a, b) => a + Math.random() * (b - a);
export const RAUSCH = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wert(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float wolke(vec2 p){ return wert(p) * .5 + wert(p * 2.1 + 3.) * .28 + wert(p * 4.3 + 7.) * .15 + wert(p * 9. + 1.) * .07; }`;

/** Alle Teilchen in einem Zeichenaufruf. Art: 0 Funke, 1 Rauch und Staub, 2 Feuer, 3 Splitter */
export function teilchen(n) {
  const g = new T.InstancedBufferGeometry(), basis = new T.PlaneGeometry(1, 1); g.index = basis.index; g.setAttribute('position', basis.attributes.position); g.instanceCount = n;
  const felder = {}; for (const [k, w] of Object.entries({ ort: 4, tempo: 4, mass: 4, ton: 4 })) { const a = felder[k] = new T.InstancedBufferAttribute(new Float32Array(n * w), w); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); }
  felder.ort.array.fill(-99);
  const uhr = { value: 0 };
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { uhr }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    // ort: xyz, Beginn. tempo: xyz, Bodenhöhe. mass: Größe am Anfang, Größe am Ende, Dauer, Art + Zufall. ton: Farbe, Deckkraft
    vertexShader: `attribute vec4 ort, tempo, mass, ton; uniform float uhr; varying vec2 vU; varying vec4 vC; varying float vT, vA, vS, vNah;
      void main(){ float t = uhr - ort.w, l = t / mass.z; vA = floor(mass.w); vS = fract(mass.w); vT = l; vU = position.xy * 2.; vC = ton;
        if (l < 0. || l >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        vec3 p, v = tempo.xyz; float r = mix(mass.x, mass.y, vA < .5 ? l : 1. - pow(1. - l, 2.6));
        if (vA < .5 || vA > 2.5) { p = ort.xyz + v * t * (1. - .18 * min(t, 1.5)); p.y -= 4.9 * t * t; float b = tempo.w + r * .4; if (p.y < b) p.y = b + abs(sin(t * 17. + vS * 6.)) * .12 * max(1. - t, 0.) * (1. - vS * .5); }
        else { float k = vA > 1.5 ? 5. : 3.2; p = ort.xyz + v * (1. - exp(-t * k)) / k; p.y += (vA > 1.5 ? .55 : .22) * t * t / (1. + t); }
        vec4 q = viewMatrix * vec4(p, 1.); vNah = smoothstep(.12, .6, -q.z);
        if (vA < .5) { vec3 w = mat3(viewMatrix) * (v * max(1. - t * .5, .2) - vec3(0., 9.8 * t, 0.)); vec2 d = length(w.xy) > .01 ? normalize(w.xy) : vec2(1., 0.); float la = r * (1. + min(length(w.xy) * 1.1, 9.)); q.xy += d * position.x * la + vec2(-d.y, d.x) * position.y * r; }
        else { float a = vS * 6.28 + (vA > 2.5 ? t * (vS - .5) * 40. : t * (vS - .5) * 1.2), c = cos(a), s = sin(a); vec2 e = position.xy; if (vA > 2.5) e.y *= .35 + .6 * abs(sin(t * 23. * vS)); q.xy += mat2(c, -s, s, c) * e * r; }
        gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec2 vU; varying vec4 vC; varying float vT, vA, vS, vNah; ${RAUSCH}
      void main(){ float r = length(vU);
        if (vA < .5) { float f = pow(max(1. - r, 0.), 1.6) * (1. - vT * vT) * vC.a; gl_FragColor = vec4(vC.rgb * f * mix(vec3(1.), vec3(1., .45, .2), vT), 0.); return; }
        if (vA > 2.5) { if (max(abs(vU.x), abs(vU.y) + vU.x * .3 * (vS - .5)) > .9) discard; gl_FragColor = vec4(vC.rgb, 1.) * smoothstep(1., .85, vT); return; }
        float n = wolke(vU * 1.5 + vS * 40. + vec2(0., -vT * .6)), rand = smoothstep(1., .15, r + (n - .5) * .9);
        if (vA > 1.5) { float m = wolke(vU * 2.6 + vS * 71. + vec2(vT * .5, -vT)); m = smoothstep(.25, .75, m * .65 + n * .35); rand = smoothstep(1., .35, r + (.5 - m) * 1.1); float h = clamp(rand * (.35 + m) * (1.25 - vT * .9) - (1. - m) * (.12 + vT * .8), 0., 1.);
          vec3 f = vec3(1., .16, .02) * smoothstep(0., .35, h) * 1.6 + vec3(1., .46, .1) * smoothstep(.2, .75, h) * 2.6 + vec3(1., .8, .5) * smoothstep(.6, 1.1, h) * 6.; float a = rand * smoothstep(1., .5, vT) * .9;
          gl_FragColor = vec4(f * vC.rgb * vC.a * smoothstep(1., .55, vT) + vec3(.012) * a, a) * vNah; return; }
        float a = rand * smoothstep(0., .06, vT) * pow(1. - vT, 1.5) * vC.a * (.35 + n) * vNah; gl_FragColor = vec4(vC.rgb * (.55 + .75 * n - vU.y * .16) * a, a); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.ohneSpiegel = true;
  let k = 0, t = 0;
  const setze = (ort, v, boden, art, g0, g1, dauer, farbe, deck, warten = 0) => {
    felder.ort.set([ort.x, ort.y, ort.z, t + warten], k * 4) ; felder.tempo.set([v.x, v.y, v.z, boden], k * 4); felder.mass.set([g0, g1, dauer, art + Math.random() * .99], k * 4); felder.ton.set([...farbe, deck], k * 4);
    for (const f in felder) felder[f].needsUpdate = true; k = (k + 1) % n;
  };
  return { mesh: m, setze, takt(dt) { t += dt; uhr.value = t; }, leeren() { felder.ort.array.fill(-99); felder.ort.needsUpdate = true; } };
}

/** Spuren auf Flächen: Einschusslöcher, Sprünge im Glas, Brandflecken */
export function spuren(n) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 256; const g = c.getContext('2d'); g.lineCap = 'round';
  const zacken = (x, y, r, a, n, s) => { g.beginPath(); for (let i = 0; i <= n; i++) { const w = i / n * 6.283, q = r * z(1 - s, 1 + s); g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } g.fillStyle = a; g.fill(); };
  const schein = (x, y, r, a, b) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // Metall: Ruß, aufgeworfener Rand, Loch
  schein(128, 128, 116, 'rgba(8,8,9,.62)', 'rgba(8,8,9,0)');
  for (let i = 0; i < 26; i++) { const w = z(0, 6.283), l = z(50, 105); g.strokeStyle = `rgba(10,10,11,${z(.15, .45)})`; g.lineWidth = z(1, 4); g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(w) * l, 128 + Math.sin(w) * l); g.stroke(); }
  zacken(128, 128, 44, 'rgba(96,97,99,.95)', 17, .2); zacken(130, 131, 37, 'rgba(38,39,41,1)', 15, .16); zacken(128, 128, 27, 'rgba(3,3,4,1)', 13, .12);
  g.strokeStyle = 'rgba(180,182,184,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 39, 2.4, 4.6); g.stroke();
  // Glas: Sprünge
  g.save(); g.beginPath(); g.rect(256, 0, 256, 256); g.clip(); schein(384, 128, 60, 'rgba(210,225,235,.55)', 'rgba(210,225,235,0)');
  for (let i = 0; i < 21; i++) { let a = i / 21 * 6.283 + z(-.1, .1), x = 384, y = 128; const l = z(45, 122); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += z(-.2, .2); x += Math.cos(a) * l / 6; y += Math.sin(a) * l / 6; g.lineTo(x, y); } g.strokeStyle = `rgba(222,236,245,${z(.35, .9)})`; g.lineWidth = z(.8, 2.2); g.stroke(); }
  for (const r of [18, 36, 62]) { g.beginPath(); for (let i = 0; i <= 21; i++) { const a = i / 21 * 6.283, q = r * z(.8, 1.2); g.lineTo(384 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.strokeStyle = 'rgba(222,236,245,.4)'; g.lineWidth = 1.2; g.stroke(); }
  zacken(384, 128, 9, 'rgba(240,248,252,.95)', 9, .3); g.restore();
  // Brandfleck
  schein(640, 128, 122, 'rgba(5,5,5,.92)', 'rgba(5,5,5,0)');
  for (let i = 0; i < 90; i++) { const w = z(0, 6.283), a = z(20, 50), l = z(60, 124); g.strokeStyle = `rgba(6,6,6,${z(.08, .4)})`; g.lineWidth = z(1, 8); g.beginPath(); g.moveTo(640 + Math.cos(w) * a, 128 + Math.sin(w) * a); g.lineTo(640 + Math.cos(w) * l, 128 + Math.sin(w) * l); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const geo = new T.PlaneGeometry(1, 1), feld = new T.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('feld', feld);
  const licht = Array.from({ length: n }, () => .2), hell = new T.InstancedBufferAttribute(new Float32Array(licht), 1); geo.setAttribute('hell', hell);
  const m = new T.InstancedMesh(geo, new T.ShaderMaterial({
    uniforms: { bild: { value: t }, strom: allgemein.strom }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `attribute float feld, hell; varying vec2 vU; varying float vH; void main(){ vU = vec2((uv.x + feld) / 3., uv.y); vH = hell; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D bild; uniform float strom; varying vec2 vU; varying float vH; void main(){ vec4 c = texture2D(bild, vU); gl_FragColor = vec4(c.rgb * vH * (.2 + .8 * strom), c.a); }`,
  }), n);
  m.frustumCulled = false; m.renderOrder = 2; m.userData.ohneSpiegel = true; let k = 0; const o = new T.Object3D(), null_ = new T.Matrix4().makeScale(0, 0, 0), ziel = new T.Vector3();
  const leeren = () => { for (let i = 0; i < n; i++) m.setMatrixAt(i, null_); m.instanceMatrix.needsUpdate = true; }; leeren();
  return { mesh: m, leeren, setze(art, ort, normale, groesse, helligkeit = .25) {
    o.position.copy(ort).addScaledVector(normale, .002 + (k % 7) * .0002); o.up.set(0, Math.abs(normale.y) > .9 ? 0 : 1, Math.abs(normale.y) > .9 ? 1 : 0); o.lookAt(ziel.copy(o.position).add(normale)); o.rotateZ(z(0, 6.283)); o.scale.setScalar(groesse); o.updateMatrix();
    m.setMatrixAt(k, o.matrix); m.instanceMatrix.needsUpdate = true; feld.setX(k, art); feld.needsUpdate = true; hell.setX(k, helligkeit); hell.needsUpdate = true; k = (k + 1) % n;
  } };
}

/** Mündungsfeuer: Stern nach vorn und zwei gekreuzte Flammen. projektion: GLSL, das gl_Position der Waffe anpasst */
export function muendungsfeuer(projektion, uniforms) {
  const u = { ...uniforms, alter: { value: 9 }, saat: { value: 0 } }, g = new T.Group();
  const stoff = stern => new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `varying vec2 vU; ${projektion.kopf} void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); ${projektion.ende} }`,
    fragmentShader: `uniform float alter, saat; varying vec2 vU; ${RAUSCH} void main(){ float k = max(1. - alter / .05, 0.), f;
      ${stern ? `float r = length(vU), a = atan(vU.y, vU.x) + saat * 6.; float z = .3 + .5 * pow(abs(cos(a * 2.5)), 6.) + .25 * wert(vec2(a * 3., saat * 90.)); f = smoothstep(z, 0., r) * 1.5 + smoothstep(.22, 0., r) * 2.;`
    : `float x = (vU.x + 1.) * .5, b = (.16 + .34 * sin(min(x * 3.6, 3.14))) * (.75 + .5 * wert(vec2(x * 7. - saat * 50., saat * 33.))); f = smoothstep(b, 0., abs(vU.y)) * smoothstep(1., .3, x) * smoothstep(0., .05, x) * 1.6;`}
      gl_FragColor = vec4((vec3(1., .42, .10) * f + vec3(1., .8, .5) * f * f * 1.4) * k * 7., 1.); }`,
  });
  const vorn = new T.Mesh(new T.PlaneGeometry(.17, .17), stoff(true)); vorn.position.z = -.012; g.add(vorn);
  for (const w of [0, Math.PI / 2]) { const q = new T.PlaneGeometry(.2, .1); q.translate(.1, 0, 0); q.rotateY(Math.PI / 2); q.rotateZ(w); g.add(new T.Mesh(q, stoff(false))); }
  g.traverse(o => { o.renderOrder = 6; o.frustumCulled = false; }); g.visible = false;
  return { gruppe: g, zuenden() { u.alter.value = 0; u.saat.value = Math.random(); g.rotation.z = z(-.6, .6); g.scale.setScalar(z(.85, 1.2)); g.visible = true; }, takt(dt) { u.alter.value += dt; if (u.alter.value > .05) g.visible = false; } };
}

/** Wurfbahn: gepunktete Linie und Ring am Ende */
export function bahn(n) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i / n; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('lauf', new T.BufferAttribute(a, 1));
  const punkte = new T.Points(g, new T.ShaderMaterial({ uniforms: { gr: allgemein.punkt, zeit: allgemein.zeit }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float lauf; uniform float gr, zeit; varying float vA; void main(){ vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(gr * .022 / -v.z, 3., 16.); vA = (.35 + .65 * pow(.5 + .5 * sin(lauf * 60. - zeit * 14.), 3.)) * smoothstep(0., .07, lauf); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(2.2, .75, .22) * vA * smoothstep(1., .5, d), 1.); }` }));
  const ring = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.DoubleSide,
    vertexShader: `varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float zeit; varying vec2 vU; void main(){ float r = length(vU), w = atan(vU.y, vU.x) + zeit; float f = smoothstep(.05, .0, abs(r - .88)) * step(.2, fract(w * 1.273)) + smoothstep(.09, .0, r) + smoothstep(.88, 0., r) * .04; gl_FragColor = vec4(vec3(2.2, .62, .16) * f, 1.); }` }));
  const gruppe = new T.Group(); gruppe.add(punkte, ring); gruppe.traverse(o => { o.frustumCulled = false; o.renderOrder = 5; o.userData.ohneSpiegel = true; }); gruppe.visible = false; const v = new T.Vector3();
  return { gruppe, zeige(liste, normale) {
    for (let i = 0; i < n; i++) { const k = i / (n - 1) * (liste.length - 1), a = liste[Math.floor(k)], b = liste[Math.min(liste.length - 1, Math.floor(k) + 1)]; v.lerpVectors(a, b, k % 1); p.set([v.x, v.y, v.z], i * 3); }
    g.attributes.position.needsUpdate = true; const e = liste[liste.length - 1]; ring.position.copy(e).addScaledVector(normale, -.02); ring.lookAt(v.copy(ring.position).add(normale)); gruppe.visible = true;
  } };
}

/** Zündflamme an der Düse: kleine blaue Flamme, immer zum Betrachter gedreht */
export function flamme(projektion, uniforms) {
  const u = { ...uniforms, zeit: { value: 0 }, kraft: { value: 1 } };
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform float kraft; varying vec2 vU; ${projektion.kopf} void main(){ vU = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy * vec2(.026, .05) * (.6 + .4 * kraft) + vec2(0., .012); gl_Position = projectionMatrix * p; ${projektion.ende} }`,
    fragmentShader: `uniform float zeit, kraft; varying vec2 vU; ${RAUSCH} void main(){ float y = vU.y * .5 + .5, x = vU.x + (wert(vec2(y * 3. - zeit * 7., 3.)) - .5) * y * .9, b = (.5 - .42 * y) * smoothstep(0., .18, y), f = smoothstep(b, b * .2, abs(x)) * smoothstep(1., .35, y);
      gl_FragColor = vec4((vec3(.12, .42, 1.) * f * 2.2 + vec3(1., .5, .16) * f * f * smoothstep(.3, .8, y) * 2.4) * min(kraft, 1.6), 1.); }`,
  }));
  mesh.renderOrder = 6; mesh.frustumCulled = false;
  return { mesh, takt(dt, kraft) { u.zeit.value += dt; u.kraft.value = kraft; mesh.visible = kraft > 0; } };
}

/** Druckwelle des Schallwerfers: Ringe, die im Kegel nach vorn laufen */
export function druckwelle() {
  const n = 5, geo = new T.InstancedBufferGeometry(), basis = new T.PlaneGeometry(2, 2); geo.index = basis.index; geo.setAttribute('position', basis.attributes.position); geo.setAttribute('nr', new T.InstancedBufferAttribute(new Float32Array([0, 1, 2, 3, 4]), 1)); geo.instanceCount = n;
  const u = { alter: { value: 9 }, weite: { value: 11 }, oeffnung: { value: .5 }, kraft: { value: 1 } };
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `attribute float nr; uniform float alter, weite, oeffnung; varying vec2 vU; varying float vK, vN; void main(){ vU = position.xy; vN = nr; float t = alter - nr * .045, d = weite * (1. - exp(-max(t, 0.) * 5.5)); vK = t > 0. ? (1. - smoothstep(.12, .55, t)) * smoothstep(.0, .05, t) : 0.; float r = .06 + d * tan(oeffnung) * .82; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * r, -d, 1.); if (vK <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform float kraft; varying vec2 vU; varying float vK, vN; ${RAUSCH} void main(){ float r = length(vU), w = atan(vU.y, vU.x), z = .5 + .5 * wert(vec2(w * 6. + vN * 9., r * 5.)); float f = smoothstep(.055, 0., abs(r - .9)) * z * .5 + smoothstep(.5, .95, r) * smoothstep(1., .92, r) * .07; gl_FragColor = vec4(vec3(.32, .8, 1.15) * f * vK * kraft * (1. - vN * .13), 1.); }`,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false; mesh.userData.ohneSpiegel = true; const ziel = new T.Vector3();
  return { mesh, start(ort, richtung, weite, oeffnung, kraft) { mesh.position.copy(ort); mesh.lookAt(ziel.copy(ort).sub(richtung)); u.alter.value = 0; u.weite.value = weite; u.oeffnung.value = oeffnung; u.kraft.value = kraft; mesh.visible = true; }, takt(dt) { if (!mesh.visible) return; u.alter.value += dt; if (u.alter.value > .85) mesh.visible = false; } };
}
