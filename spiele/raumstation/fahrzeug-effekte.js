// Schatten unter den Fahrzeugen, Reifenspuren im Schnee und aufgewirbelter Schnee.
import * as T from './three.min.js';
import { allgemein } from './material.js';
import { tag } from './himmel.js';

/** Weicher Schatten, der sich an das Gelände legt. b, l: halbe Breite und Länge */
export function bodenschatten(b, l) {
  const nx = 6, nz = 10, g = new T.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, uv = g.attributes.uv, m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ vec2 q = max(abs(u) - vec2(.35, .55), 0.) / vec2(.65, .45); float a = 1. - smoothstep(0., 1., length(q)); gl_FragColor = vec4(.01, .015, .02, a * .62 * k); }' }));
  m.frustumCulled = false; m.renderOrder = 1; m.userData.ohneSpiegel = true;
  return { mesh: m, lege(f, boden, hoch) { const c = Math.cos(f.drehung), s = Math.sin(f.drehung); for (let i = 0; i < p.count; i++) { const x = (uv.getX(i) * 2 - 1) * b * 1.5, z = (uv.getY(i) * 2 - 1) * l * 1.25, wx = f.x + x * c + z * s, wz = f.z - x * s + z * c; p.setXYZ(i, wx, boden(wx, wz) + .02, wz); } p.needsUpdate = true; m.material.uniforms.k.value = 1 / (1 + Math.max(0, hoch) * 1.6); }, weg() { m.removeFromParent(); g.dispose(); m.material.dispose(); } };
}

/** Spuren: ein Band je Reifen als Ringspeicher. reihen: [quer, Breite] */
export function reifenspuren(reihen, laenge) {
  const N = laenge, R = reihen.length, P = new Float32Array(N * R * 6), A = new Float32Array(N * R * 4), ix = [], g = new T.BufferGeometry(); let n = 0, weg = 0, letzte = null;
  for (let r = 0; r < R; r++) for (let i = 0; i < N; i++) { const a = (r * N + i) * 2, b = (r * N + (i + 1) % N) * 2; ix.push(a, a + 1, b, b, a + 1, b + 1); for (const k of [0, 1]) A[(a + k) * 2] = k * 2 - 1; }
  const po = new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage), at = new T.BufferAttribute(A, 2).setUsage(T.DynamicDrawUsage), ta = new Float32Array(N * R * 2), tt = new T.BufferAttribute(ta, 1).setUsage(T.DynamicDrawUsage); g.setAttribute('position', po); g.setAttribute('art', at); g.setAttribute('strecke', tt); g.setIndex(ix);
  // Eingedrückter Schnee: dunkler, mit Stollenabdruck und hellem Rand. Der Schleier verdunkelt nur, so passt er zu Tag und Nacht
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { jetzt: { value: 0 }, lang: { value: N * .4 } },
    vertexShader: 'attribute vec2 art; attribute float strecke; uniform float jetzt, lang; varying float q, a, w; void main(){ q = art.x; w = strecke; a = art.y * smoothstep(lang, lang * .55, jetzt - strecke); vec4 v = viewMatrix * vec4(position, 1.); a *= smoothstep(70., 35., -v.z); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying float q, a, w; void main(){ float r = abs(q), mitte = smoothstep(1., .72, r), st = smoothstep(.25, .4, abs(fract(w * 7. + (r > .5 ? .5 : 0.) + r * .6) - .5) * 1.4); gl_FragColor = vec4(vec3(.05, .075, .10), a * mitte * (.30 + .24 * st)); }' }));
  mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.userData.ohneSpiegel = true;
  return {
    mesh,
    /** Nach jedem Bild. tief: wie stark sich die Reifen eindrücken, 0 unterbricht die Spur */
    takt(x, z, drehung, tief, boden) {
      if (!letzte) letzte = [x, z]; const d = Math.hypot(x - letzte[0], z - letzte[1]); if (d > 6) { letzte = [x, z]; tief = 0; } else if (d < .4) return; weg += d; letzte = [x, z]; mesh.material.uniforms.jetzt.value = weg; const c = Math.cos(drehung), s = Math.sin(drehung), i = n++ % N, nx = (i + 1) % N;
      for (let r = 0; r < R; r++) for (const k of [0, 1]) { const q = reihen[r][0] + (k * 2 - 1) * reihen[r][1] / 2, wx = x + q * c, wz = z - q * s, e = (r * N + i) * 2 + k, f = (r * N + nx) * 2 + k; P[e * 3] = wx; P[e * 3 + 1] = boden(wx, wz) + .018; P[e * 3 + 2] = wz; A[e * 2 + 1] = tief; ta[e] = weg; A[f * 2 + 1] = 0; P.copyWithin(f * 3, e * 3, e * 3 + 3); ta[f] = weg; }
      po.needsUpdate = at.needsUpdate = tt.needsUpdate = true;
    },
    leeren() { for (let i = 1; i < A.length; i += 2) A[i] = 0; at.needsUpdate = true; letzte = null; }, weg() { mesh.removeFromParent(); g.dispose(); mesh.material.dispose(); },
  };
}

/** Schneestaub hinter den Rädern. Die Flugbahn rechnet die Grafikkarte */
export function schneestaub(N) {
  const g = new T.BufferGeometry(), po = new Float32Array(N * 3), ve = new Float32Array(N * 3), ei = new Float32Array(N * 3).fill(-99); let i = 0, zuletzt = -99;
  for (const [n, a] of [['position', po], ['v0', ve], ['ei', ei]]) g.setAttribute(n, new T.BufferAttribute(a, 3).setUsage(T.DynamicDrawUsage));
  const mesh = new T.Points(g, new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit, gr: allgemein.punkt, tag, ton: allgemein.ton }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 v0, ei; uniform float zeit, gr; varying float vA, vS; void main(){ float t = zeit - ei.x, l = ei.z, k = t / l; vec3 p = position + v0 * (1. - exp(-t * 1.9)) / 1.9 + vec3(0., -1.1, 0.) * t * t; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; float s = ei.y * (.5 + 2.6 * k); gl_PointSize = clamp(gr * s / max(-v.z, .05), 1., 220.); vA = t < 0. || k > 1. ? 0. : smoothstep(0., .06, k) * (1. - k) * (1. - k) * smoothstep(.35, 1.4, -v.z); vS = fract(ei.x * 91.7 + ei.y * 733.); }`,
    fragmentShader: `uniform float tag; uniform vec3 ton; varying float vA, vS; void main(){ vec2 u = gl_PointCoord * 2. - 1.; float d = length(u), w = sin(u.x * 5. + vS * 40.) * sin(u.y * 6. - vS * 23.) * .22; float a = vA * smoothstep(1., .1, d + w); if (a < .004) discard; gl_FragColor = vec4(vec3(.95, 1., 1.06) * ton * mix(.12, 1., tag), a * .75); }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.userData.ohneSpiegel = true; const z = (a, b) => a + Math.random() * (b - a);
  return { mesh, wirf(x, y, zz, vx, vy, vz, streu, groesse, dauer) { const j = i++ % N; po.set([x + z(-.06, .06), y, zz + z(-.06, .06)], j * 3); ve.set([vx + z(-streu, streu), vy * z(.5, 1.3), vz + z(-streu, streu)], j * 3); ei.set([allgemein.zeit.value, groesse * z(.6, 1.4), dauer * z(.7, 1.3)], j * 3); zuletzt = allgemein.zeit.value; for (const n in g.attributes) g.attributes[n].needsUpdate = true; mesh.visible = true; }, takt() { if (allgemein.zeit.value - zuletzt > 3) mesh.visible = false; }, weg() { mesh.removeFromParent(); g.dispose(); mesh.material.dispose(); } };
}
