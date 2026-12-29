// Wegstangen an den Pisten: rot-orange Pfähle mit Reflektor und Lampe, alle 40 Meter, abwechselnd links und rechts.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { strecken, hoehe, spanne } from './gelaende.js';
import { offen } from './licht.js';

export function wegstangen() {
  const orte = []; for (const s of strecken) { let rest = 20, n = 0; for (let k = 0; k + 1 < s.length; k++) { const [ax, az] = s[k], dx = s[k + 1][0] - ax, dz = s[k + 1][1] - az, l = Math.hypot(dx, dz); while (rest < l) { const seite = n++ & 1 ? 1 : -1, x = ax + dx * rest / l - dz / l * 4.6 * seite, z = az + dz * rest / l + dx / l * 4.6 * seite; orte.push([x, hoehe(x, z), z]); rest += 40; } rest -= l; } }
  const gruppe = new T.Group(), M = 260, pfahl = new T.CylinderGeometry(.045, .055, 2.6, 7); pfahl.translate(0, 1.2, 0); const farbe = new Float32Array(pfahl.attributes.position.count * 3); for (let i = 0; i < farbe.length / 3; i++) { const y = pfahl.attributes.position.getY(i); farbe.set(y > 1.9 ? [.75, .20, .05] : [.10, .10, .11], i * 3); } pfahl.setAttribute('color', new T.BufferAttribute(farbe, 3));
  const stoff = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }); stoff.defines = { ...stoff.defines, RUND: 1 }; stoff.onBeforeCompile = s => { Object.assign(s.uniforms, offen); s.fragmentShader = s.fragmentShader.replace('#include <common>', 'uniform vec3 himmelslicht, bodenlicht;\n#include <common>').replace('#include <lights_fragment_maps>', 'irradiance += mix(bodenlicht, himmelslicht, .6) * PI;'); };
  const netz = new T.InstancedMesh(pfahl, stoff, M); netz.frustumCulled = false; netz.castShadow = true; netz.count = 0; gruppe.add(netz);
  const b = new T.BufferGeometry(), P = new Float32Array(M * 3), A = new Float32Array(M); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setAttribute('saat', new T.BufferAttribute(A, 1));
  const licht = new T.Points(b, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { zeit: allgemein.zeit, gr: allgemein.punkt, lampen: offen.lampen },
    vertexShader: 'attribute float saat; uniform float zeit, gr, lampen; varying float vA; void main(){ vec4 mvPosition = viewMatrix * vec4(position, 1.); float d = distance(position.xz, cameraPosition.xz), k = max(0., d - 120.); mvPosition.xyz -= (viewMatrix * vec4(0., k * k * .000255663, 0., 0.)).xyz; gl_Position = projectionMatrix * mvPosition; gl_PointSize = clamp(gr * 1.1 / -mvPosition.z, 3., gr * .5); vA = (.25 + .75 * lampen) * (.35 + .65 * pow(.5 + .5 * sin(zeit * 2.2 - saat * .7), 6.)); }',
    fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(4., 1.5, .35) * (exp(-r * 16.) * 3. + exp(-r * 5.) * .22) * max(1. - r, 0.) * vA, 1.); }' })); licht.frustumCulled = false; licht.renderOrder = 5; licht.userData.ohneSpiegel = true; gruppe.add(licht);
  let wo = [1e9, 1e9]; const o = new T.Object3D();
  return { gruppe, takt(x, z) { if (Math.hypot(x - wo[0], z - wo[1]) < 25) return; wo = [x, z]; let n = 0; orte.forEach((p, i) => { const dx = spanne(x, p[0]), dz = spanne(z, p[2]); if (n >= M || Math.hypot(dx, dz) > 900) return; o.position.set(x + dx, p[1], z + dz); o.rotation.set(Math.sin(i * 7) * .06, i, Math.cos(i * 5) * .06); o.updateMatrix(); netz.setMatrixAt(n, o.matrix); P.set([x + dx, p[1] + 2.55, z + dz], n * 3); A[n++] = i; }); netz.count = n; netz.instanceMatrix.needsUpdate = true; b.setDrawRange(0, n); b.attributes.position.needsUpdate = b.attributes.saat.needsUpdate = true; } };
}
