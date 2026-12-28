// Draußen auf Nyx IV: Himmel mit Ring, Wolken und Polarlicht, ferne Berge, Schneetreiben, Feuer, Rauch und Funken der Trümmer am Himmel.
import * as T from './three.min.js';
import { allgemein } from './material.js';
import { RAUSCHEN } from './effekte.js';

const v3 = a => new T.Vector3(...a);
/** Helligkeit von Schnee, Schwaden und Rauch in der Luft: 1 am Tag */
export const tag = { value: 1 };
/** Stimmung eines Gebiets. Farben linear, sonne zeigt zur Sonne. Zahlen zwischen 0 und 1 für wolken, sterne, ring, polar */
export const WETTER = { sonne: [-.6, .16, -.78], sonnenfarbe: [3.2, 1.7, .9], zenit: [.035, .075, .16], horizont: [.30, .36, .44], glut: [.75, .34, .16], wolken: .55, wolkenfarbe: [.16, .18, .22], sterne: .5, ring: .8, polar: 0, berge: 1, blitz: 0 };

/** Himmelskuppel und Berge. liefert { gruppe, uniforms, takt(t) } */
export function himmel(bilder, w = {}, { berge: bergHoehe = 60, nah = 60, saat = 1 } = {}) {
  w = { ...WETTER, ...w }; const g = new T.Group(), s = v3(w.sonne).normalize();
  const u = { zeit: allgemein.zeit, strom: { value: 1 }, wolke: { value: bilder.wolken }, fels: { value: bilder.fels }, sonne: { value: s }, sonnenfarbe: { value: v3(w.sonnenfarbe) }, zenit: { value: v3(w.zenit) }, horizont: { value: v3(w.horizont) }, glut: { value: v3(w.glut) }, wolken: { value: w.wolken }, wolkenfarbe: { value: v3(w.wolkenfarbe) }, sterne: { value: w.sterne }, ring: { value: w.ring }, polar: { value: w.polar }, blitz: { value: 0 }, blitzOrt: { value: new T.Vector3(1, .1, 0) }, schein: { value: 1 } };
  const FARBE = `uniform vec3 sonne, sonnenfarbe, zenit, horizont, glut; uniform float strom, schein;
    vec3 luft(vec3 d){ float y = max(d.y, 0.), a = max(dot(normalize(vec3(d.x, .0, d.z)), normalize(vec3(sonne.x, 0., sonne.z))), 0.); vec3 c = mix(horizont, zenit, 1. - exp(-y * 3.6)); return c + glut * pow(a, 5.) * exp(-y * 6.5) * schein; }`;
  const kuppel = new T.Mesh(new T.SphereGeometry(600, 48, 32), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); gl_Position = p; }',
    fragmentShader: `uniform sampler2D wolke; uniform float zeit, wolken, sterne, ring, polar, blitz; uniform vec3 wolkenfarbe, blitzOrt; varying vec3 vP; ${RAUSCHEN} ${FARBE}
      void main(){ vec3 d = normalize(vP); float y = max(d.y, 0.), so = max(dot(d, sonne), 0.); vec3 c = luft(d); float nacht = clamp(1. - dot(c, vec3(1.2)), 0., 1.);
        // Sterne, gehen im Dunst unter
        if (sterne > 0.) { vec3 q = d * 170.; vec3 i = floor(q), f = fract(q) - .5; float r = h21(i.xy + i.z * 17.3); float st = step(.985, r) * smoothstep(.38, .0, length(f - (vec3(h21(i.yz), h21(i.zx), h21(i.xy + 3.)) - .5) * .5)); c += vec3(.8, .9, 1.) * st * (.3 + 2.5 * pow(fract(r * 917.), 6.)) * sterne * nacht * smoothstep(.06, .4, y) * (.7 + .3 * sin(zeit * 3. + r * 900.)); }
        // Ring von Nyx: schmaler Bogen, Bänder wie aus dem All
        if (ring > 0.) { vec3 n = normalize(vec3(.36, .60, .71)); float h = dot(d, n) - .02, a = h / .115; if (abs(a) < 1.) { float t = a * .5 + .5, b = texture2D(wolke, vec2(t * .9, .21)).b * .7 + texture2D(wolke, vec2(t * 2.6, .63)).b * .3; b = smoothstep(.22, .8, b) * smoothstep(0., .08, t) * smoothstep(1., .85, t) * (1. - .8 * smoothstep(.035, .0, abs(t - .62)));
          c += vec3(.50, .56, .62) * b * ring * smoothstep(.05, .6, y) * (.25 + .75 * smoothstep(-.8, .6, dot(d, sonne))) * .55; } }
        if (polar > 0.) { vec2 p = d.xz / (y + .25); float k = texture2D(wolke, p * .06 + zeit * .0016).r, f = texture2D(wolke, vec2(p.x * .35 + k, p.y * .02 + zeit * .003)).g, b = smoothstep(.09, .0, abs(k - .52)) * (.35 + f); c += mix(vec3(.05, .75, .45), vec3(.25, .25, .8), smoothstep(.2, .7, y)) * b * polar * smoothstep(.05, .3, y) * smoothstep(1., .5, y); }
        // Sonne hinter dünnem Dunst
        c += sonnenfarbe * (pow(so, 1800.) * 14. + pow(so, 60.) * .28 + pow(so, 8.) * .07) * schein;
        // zwei Wolkenschichten, von der Sonne angestrahlt
        vec2 p = d.xz / (y + .16); vec3 a = texture2D(wolke, p * .034 + zeit * vec2(.0011, .0005)).rgb, b = texture2D(wolke, p * .11 + a.r * .12 + zeit * vec2(.0022, .0012)).rgb; float di = a.r * .5 + a.g * .25 + b.g * .3 + b.b * .16;
        float wo = smoothstep(.84 - wolken * .5, 1.10 - wolken * .42, di), hi = texture2D(wolke, (d.xz + sonne.xz * .05) / (y + .16) * .034 + zeit * vec2(.0011, .0005)).r; float rand = clamp(.45 + (a.r - hi) * 5., 0., 1.);
        vec3 wc = wolkenfarbe * (.55 + .9 * rand) + (sonnenfarbe * .14 + glut * .25) * pow(so, 3.) * (.35 + rand) * schein; wc += vec3(.7, .8, 1.) * blitz * pow(max(dot(d, blitzOrt), 0.), 6.) * 3.;
        c = mix(c, wc, wo * smoothstep(.0, .12, y) * .92); c = mix(luft(vec3(d.x, 0., d.z)), c, smoothstep(-.02, .13, d.y));
        gl_FragColor = vec4(c * strom, 1.); }` }));
  kuppel.frustumCulled = false; kuppel.renderOrder = -2; g.add(kuppel);
  if (w.berge) g.add(gebirge(u, FARBE, bergHoehe, nah, saat));
  let naechster = 4;
  return { gruppe: g, uniforms: u, wetter: w, takt(t, dt = .016) {
    u.blitz.value *= Math.exp(-dt * 9); if (w.blitz && t > naechster) { u.blitz.value = w.blitz * (.5 + Math.random()); if (Math.random() < .55) naechster = t + .09 + Math.random() * .1; else { naechster = t + 3 + Math.random() * 11; const a = Math.random() * 6.28; u.blitzOrt.value.set(Math.cos(a), .18, Math.sin(a)).normalize(); } }
  } };
}

const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const glatt = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
function gebirge(u, FARBE, hoehe, nah, saat) {
  const A = 220, R = 26, P = new Float32Array((A + 1) * R * 3), ix = [];
  for (let r = 0; r < R; r++) for (let a = 0; a <= A; a++) {
    const w = (a % A) / A * 6.28318, ra = nah * Math.pow(9, r / (R - 1)), x = Math.cos(w) * ra, z = Math.sin(w) * ra; let h = 0, k = 1, f = 1 / 95;
    for (let o = 0; o < 5; o++) { const n = 1 - Math.abs(glatt(x * f + saat * 7.7 + o * 3, z * f + saat * 3.1) * 2 - 1); h += (o ? n * n : .35 * n + .5 * n * n) * k; k *= .46; f *= 2.1; }
    P.set([x, (h - .62) * hoehe * Math.min(1, .25 + r / 11) * (.55 + .75 * glatt(x / 260 + saat, z / 260)) - 1.5, z], (r * (A + 1) + a) * 3); if (r + 1 < R && a < A) { const i = r * (A + 1) + a; ix.push(i, i + A + 1, i + 1, i + 1, i + A + 1, i + A + 2); }
  }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setIndex(ix); b.computeVertexNormals();
  const m = new T.Mesh(b, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: 'varying vec3 vP, vN; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform sampler2D fels; varying vec3 vP, vN; ${FARBE}
      void main(){ vec3 n = normalize(vN); if (n.y < 0.) n = -n; vec3 a = texture2D(fels, vP.xz * .012).rgb, b = texture2D(fels, vec2(vP.x + vP.z, vP.y * 1.6) * .03).rgb; n = normalize(n + vec3(a.r - .5, 0., a.g - .5) * 1.3 + vec3(b.r - .5, b.g - .5, b.r - .5) * .8);
        float s = smoothstep(.48, .72, n.y + (a.b - .5) * .3), l = length(vP - cameraPosition); vec3 c = mix(vec3(.075, .08, .09) * (.5 + b.b), vec3(.60, .67, .74), s); vec3 d = (vP - cameraPosition) / l;
        c *= sonnenfarbe * max(dot(n, sonne), 0.) * .8 * schein + mix(horizont * .6, zenit * 2.2 + horizont * .35, n.y * .5 + .5); float f = 1. - exp(-l * .0042 - max(0., 14. - vP.y) * .010); gl_FragColor = vec4(mix(c * strom, luft(vec3(d.x, max(d.y, 0.) * .4, d.z)) * strom, f), 1.); }` }));
  m.renderOrder = -1; return m;
}

/** Schneetreiben um die Kamera. staerke 0 bis 1 (Sturm), wind [x, z] in m/s */
export function schneetreiben({ zahl = 1600, wind = [1.6, .5], staerke = .3, farbe = [.55, .62, .7] } = {}) {
  const g = new T.BufferGeometry(), sa = new Float32Array(zahl * 4); for (let i = 0; i < sa.length; i++) sa[i] = Math.random(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(zahl * 3), 3)); g.setAttribute('sa', new T.BufferAttribute(sa, 4));
  const u = { zeit: allgemein.zeit, gr: allgemein.punkt, strom: tag, versatz: { value: new T.Vector3() }, staerke: { value: staerke }, farbe: { value: v3(farbe) }, dach: { value: Array.from({ length: 6 }, () => new T.Vector4()) } }, w = new T.Vector2(...wind);
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 sa; uniform float zeit, gr, staerke; uniform vec3 versatz; uniform vec4 dach[6]; varying float vA; void main(){ vec3 k = vec3(17., 9., 17.), p = sa.xyz * k + versatz * (.75 + .5 * sa.w); p += vec3(sin(zeit * 1.3 + sa.w * 40.), sin(zeit * 1.9 + sa.w * 70.) * .4, cos(zeit * 1.1 + sa.w * 90.)) * .22;
      p = mod(p - cameraPosition + k * .5, k) - k * .5; vec3 o = p + cameraPosition; vec4 v = viewMatrix * vec4(o, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(gr * (.009 + .016 * sa.w * sa.w) * (1. + 1.6 * staerke * staerke) / -v.z, 1., gr * .03);
      vA = step(sa.x * .999 + sa.y * .0005, .2 + .8 * staerke) * smoothstep(.25, .9, -v.z) * smoothstep(8.5, 5., length(p)) * (.35 + .5 * staerke); for (int i = 0; i < 6; i++) if (o.x > dach[i].x && o.x < dach[i].y && o.z > dach[i].z && o.z < dach[i].w) vA = 0.; }`,
    fragmentShader: 'uniform vec3 farbe; uniform float strom; varying float vA; void main(){ if (vA < .01) discard; float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(farbe * strom, vA * pow(max(1. - d, 0.), 1.3)); }' }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.ohneSpiegel = true;
  return { mesh: m, uniforms: u, wind: w, takt(dt) { const k = 1 + u.staerke.value * 5, b = .75 + .35 * Math.sin(allgemein.zeit.value * .37) * Math.sin(allgemein.zeit.value * .23); u.versatz.value.x += w.x * k * b * dt; u.versatz.value.z += w.y * k * b * dt; u.versatz.value.y -= (.55 + u.staerke.value * .9) * dt; } };
}

/** Flache Schwaden, die über den Boden ziehen (Triebschnee, Nebel). boden(x, z) gibt die Höhe */
export function schwaden({ zahl = 26, bereich = [-24, 24, -32, 32], boden = () => 0, wind = [1.6, .5], farbe = [.42, .48, .55], dichte = .16, gross = 5, hoch = .5, dach = [] } = {}) {
  const [x0, x1, z0, z1] = bereich, B = x1 - x0, L = z1 - z0, liste = Array.from({ length: zahl }, () => ({ x: x0 + Math.random() * B, z: z0 + Math.random() * L, g: gross * (.6 + Math.random() * .9), s: Math.random() })), g = new T.BufferGeometry(), P = new Float32Array(zahl * 3), S = new Float32Array(zahl * 2);
  liste.forEach((q, i) => S.set([q.g, q.s], i * 2)); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('sa', new T.BufferAttribute(S, 2)); const u = { zeit: allgemein.zeit, gr: allgemein.punkt, strom: tag, farbe: { value: v3(farbe) }, dichte: { value: dichte } };
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec2 sa; uniform float gr; varying float vA, vS; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(gr * sa.x / -v.z, gr * 1.6); vA = smoothstep(1.2, 5., -v.z) * smoothstep(60., 30., -v.z); vS = sa.y; }',
    fragmentShader: `uniform vec3 farbe; uniform float zeit, strom, dichte; varying float vA, vS; ${RAUSCHEN} void main(){ vec2 u = gl_PointCoord - .5; float r = length(u * vec2(1., 2.1)) * 2.; if (r > 1.) discard; float n = wert(u * vec2(3., 6.) + vS * 40. + vec2(-zeit * .25, 0.)) * .6 + wert(u * vec2(8., 15.) + vS * 70. + vec2(-zeit * .5, zeit * .05)) * .4; gl_FragColor = vec4(farbe * strom, smoothstep(1., .1, r) * smoothstep(.25, .8, n) * vA * dichte); }` }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.ohneSpiegel = true;
  return { mesh: m, uniforms: u, wind, takt(dt) { liste.forEach((q, i) => { q.x += wind[0] * (.6 + q.s) * dt; q.z += wind[1] * (.6 + q.s) * dt; if (q.x > x1) q.x -= B; if (q.x < x0) q.x += B; if (q.z > z1) q.z -= L; if (q.z < z0) q.z += L; const drin = dach.some(d => q.x > d[0] - q.g * .4 && q.x < d[1] + q.g * .4 && q.z > d[2] - q.g * .4 && q.z < d[3] + q.g * .4); P.set([q.x, drin ? -99 : boden(q.x, q.z) + hoch * q.g * .4, q.z], i * 3); }); g.attributes.position.needsUpdate = true; } };
}

/** Feuer an mehreren Stellen: orte [[x, y, z, Größe], ...], ein Netz für alle */
export function feuer(orte, je = 26) {
  const n = orte.length * je, g = new T.BufferGeometry(), P = new Float32Array(n * 3), S = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const o = orte[i / je | 0]; P.set(o.slice(0, 3), i * 3); S.set([Math.random(), Math.random(), Math.random(), o[3] || 1], i * 4); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('sa', new T.BufferAttribute(S, 4)); const u = { zeit: allgemein.zeit, gr: allgemein.punkt, kraft: { value: 1 } };
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 sa; uniform float zeit, gr, kraft; varying float vL, vS; void main(){ float l = fract(sa.x + zeit * (.75 + .5 * sa.y)), g = sa.w; float a = sa.z * 6.283, r = sqrt(sa.y) * .34 * g * (1. - l * .7); vec3 p = position + vec3(cos(a) * r + sin(zeit * 2.3 + sa.x * 20.) * .09 * g * l + l * l * .3 * g, l * 1.35 * g * (.6 + .6 * sa.z), sin(a) * r);
      vec4 v = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(gr * g * (.52 - l * .30) / -v.z, gr * .8) * kraft; vL = l; vS = sa.y * 9. + sa.x * 31.; }`,
    fragmentShader: `uniform float zeit; varying float vL, vS; ${RAUSCHEN} void main(){ vec2 u = gl_PointCoord - .5; u.y *= .8; float n = wert(vec2(u.x * 7. + vS, u.y * 5. + zeit * 3.2 + vS)) * .6 + wert(vec2(u.x * 15. - vS, u.y * 11. + zeit * 6.)) * .4, r = length(u) * 2. + (n - .5) * .9; float a = smoothstep(.95, .1, r) * smoothstep(0., .1, vL) * (1. - vL); gl_FragColor = vec4(mix(vec3(3.4, 1.15, .22), vec3(1.5, .20, .03), clamp(vL * 1.3 + r * .4, 0., 1.)) * a * .62, 1.); }` }));
  m.frustumCulled = false; m.renderOrder = 6; m.userData.ohneSpiegel = true; return { mesh: m, uniforms: u };
}

/** Rauchsäule, von weitem sichtbar. orte wie bei feuer, hoch in Metern */
export function rauch(orte, { hoch = 26, wind = [5, 1.5], je = 30, farbe = [.030, .032, .036], schein = [.55, .20, .06] } = {}) {
  const n = orte.length * je, g = new T.BufferGeometry(), P = new Float32Array(n * 3), S = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const o = orte[i / je | 0]; P.set(o.slice(0, 3), i * 3); S.set([(i % je) / je, Math.random(), Math.random(), o[3] || 1], i * 4); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('sa', new T.BufferAttribute(S, 4));
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit, gr: allgemein.punkt, strom: tag, hoch: { value: hoch }, wind: { value: new T.Vector2(...wind) }, farbe: { value: v3(farbe) }, schein: { value: v3(schein) } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 sa; uniform float zeit, gr, hoch; uniform vec2 wind; varying float vL, vS, vA; void main(){ float l = fract(sa.x + zeit * .045), g = sa.w; vec3 p = position + vec3(wind.x * l * l + (sa.y - .5) * (1. + 4. * l), hoch * l * (.85 + .3 * sa.z) + .5, wind.y * l * l + (sa.z - .5) * (1. + 4. * l)) * vec3(g, g, g); vec4 v = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(gr * g * (1.1 + 8. * l) / -v.z, gr * 1.5); vL = l; vS = sa.y * 50.; vA = smoothstep(.5, 3., -v.z); }`,
    fragmentShader: `uniform float zeit, strom; uniform vec3 farbe, schein; varying float vL, vS, vA; ${RAUSCHEN} void main(){ vec2 u = gl_PointCoord - .5; float w = vS + zeit * .06, c = cos(w), s = sin(w); vec2 q = mat2(c, -s, s, c) * u; float n = wert(q * 4. + vS) * .55 + wert(q * 9. + vS) * .3 + wert(q * 19. + vS) * .15, r = length(u) * 2. + (n - .5) * .7; float a = smoothstep(1., .25, r) * smoothstep(0., .04, vL) * pow(1. - vL, .8) * .5 * vA; gl_FragColor = vec4(farbe * strom * (.5 + 1.6 * n - u.y) + schein * exp(-vL * 26.) * n, a); }` }));
  m.frustumCulled = false; m.renderOrder = 5; m.userData.ohneSpiegel = true; return m;
}

/** Bohrturm von Nyx-1, von weitem: Gitterturm mit warmem Flutlicht und rotem Blinklicht */
export function fernturm(ort, hoch = 46) {
  const g = new T.Group(), dunkel = new T.MeshBasicMaterial({ color: new T.Color(.055, .07, .09) }), kasten = new T.BoxGeometry(1, 1, 1), stab = (a, b, d) => { const m = new T.Mesh(kasten, dunkel); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(d, d, a.distanceTo(b)); m.lookAt(b.clone().multiplyScalar(2).sub(m.position.clone().multiplyScalar(1))); m.lookAt(b); g.add(m); };
  const e = (k, y) => { const r = 5.5 - 4.2 * y / hoch; return new T.Vector3((k & 1 ? 1 : -1) * r, y, (k & 2 ? 1 : -1) * r); }, n = 7, KANTEN = [[0, 1], [1, 3], [3, 2], [2, 0]];
  for (let i = 0; i < n; i++) { const a = hoch * i / n, b = hoch * (i + 1) / n; for (let k = 0; k < 4; k++) stab(e(k, a), e(k, b), .55); for (const [p, q] of KANTEN) { stab(e(p, b), e(q, b), .32); stab(e(p, a), e(q, b), .24); } }
  const schein = (farbe, y, r) => { const m = new T.Sprite(new T.ShaderMaterial({ uniforms: { farbe: { value: v3(farbe) }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `varying vec2 vU; void main(){ vU = uv - .5; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += (uv - .5) * ${r.toFixed(1)}; gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'uniform vec3 farbe; uniform float k; varying vec2 vU; void main(){ float r = length(vU) * 2.; gl_FragColor = vec4(farbe * k * (exp(-r * 26.) * 9. + exp(-r * 6.) * .35) * max(1. - r, 0.), 1.); }' })); m.position.y = y; m.renderOrder = -1; m.frustumCulled = false; g.add(m); return m.material.uniforms.k; };
  schein([3.2, 1.9, .9], hoch * .62, 60); schein([3.2, 1.9, .9], hoch * .3, 40); const rot = schein([4, .4, .15], hoch + 1.5, 34); g.position.fromArray(ort);
  return { gruppe: g, takt(t) { rot.value = .12 + .88 * Math.max(0, Math.sin(t * 2.2)) ** 3; } };
}

/** Trümmer von Erebos, die weit weg als Feuerstreifen niedergehen */
export function sternschnuppen(zahl = 5, richtung = [.8, -.42, .3]) {
  const g = new T.PlaneGeometry(1, 1), liste = [], gr = new T.Group(), d = v3(richtung).normalize(), hoch = new T.Vector3(), quer = new T.Vector3(), mat = new T.Matrix4();
  for (let i = 0; i < zahl; i++) { const k = { value: 0 }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { k }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k; varying vec2 vU; void main(){ float q = abs(vU.y - .5) * 2., x = vU.x; float a = pow(x, 3.) * pow(max(1. - q / (.12 + .88 * x), 0.), 2.) * smoothstep(1., .985, x); gl_FragColor = vec4(mix(vec3(2.2, .55, .12), vec3(7., 4.6, 2.6), pow(x, 14.)) * a * k, 1.); }' })); m.frustumCulled = false; m.renderOrder = -1; m.visible = false; gr.add(m); liste.push({ m, k, t: -Math.random() * 9 - i * 2, o: new T.Vector3(), g: 1 }); }
  gr.userData.ohneSpiegel = true;
  return { gruppe: gr, takt(dt, kam) { for (const q of liste) { q.t += dt; if (q.t < 0) { q.m.visible = false; continue; } if (!q.m.visible) { const a = Math.random() * 6.28; q.o.set(Math.cos(a) * 380, 170 + Math.random() * 130, Math.sin(a) * 380); q.g = .5 + Math.random(); q.m.visible = true; }
    const l = q.t / 5; q.m.position.copy(q.o).addScaledVector(d, q.t * 34); if (l > 1 || q.m.position.y < 6) { q.t = -2 - Math.random() * 12; continue; } hoch.copy(kam.position).sub(q.m.position).normalize(); quer.crossVectors(hoch, d).normalize(); mat.makeBasis(d, quer, hoch); q.m.quaternion.setFromRotationMatrix(mat); q.m.scale.set(70 * q.g, 3.4 * q.g, 1); q.k.value = Math.sin(Math.min(1, l) * 3.14) * q.g; } } };
}
