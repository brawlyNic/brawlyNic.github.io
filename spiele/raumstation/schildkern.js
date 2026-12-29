// Der Schildkern, die gleiche Maschine in allen fünf Schildwerken (innen.py: schildkern). Drei Klemmen halten ihn. Sind alle offen, überlädt er und verglüht.
import * as T from './three.min.js';
import { allgemein } from './material.js';
import { funken } from './effekte.js';
import { feuer } from './himmel.js';

const sanft = k => k * k * (3 - 2 * k);
/** Liefert { klemme(n, k), takt(dt), aus, licht }. licht: Helligkeit für die Lichtgruppe 1. Der Raum braucht punkte.kern und beweglich kern, kernring1, kernring2, klemme1 bis 3 */
export function schildkern(spiel, raum) {
  const p = raum.punkte.kern, b = raum.beweglich, offen = [0, 0, 0], g = raum.gruppe, u = { zeit: allgemein.zeit, kraft: { value: 1 }, wut: { value: 0 } }; let ende = 0, dreh = 0, zeit = 0, naechst = 0, neu = true;
  const huelle = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vP = position; vec4 v = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -v.xyz; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float zeit, kraft, wut; varying vec3 vN, vV, vP; float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.7))) * 43758.5); }
      float r(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vV))); vec3 q = vP * 3.2 + vec3(0., -zeit * (.7 + 2. * wut), zeit * .3); float a = r(q) * .6 + r(q * 2.3) * .4, ader = smoothstep(.09 + .06 * wut, 0., abs(a - .5));
        vec3 c = mix(vec3(.10, .62, .95), vec3(1.5, .42, .12), wut); gl_FragColor = vec4(c * (pow(f, 2.4) * .9 + ader * (.5 + 1.6 * wut) + .03) * kraft, 1.); }` }));
  huelle.position.fromArray(p); huelle.scale.set(.82, 1.25, .82); huelle.renderOrder = 4; huelle.userData.ohneSpiegel = true; g.add(huelle);
  const f = funken(p); f.mesh.renderOrder = 5; f.mesh.userData.ohneSpiegel = true; g.add(f.mesh);
  const brand = feuer([[p[0], p[1] - 1, p[2], 1.8], [p[0] + .9, p[1] - 1.9, p[2] + .6, 1.3], [p[0] - .8, p[1] - 1.9, p[2] - .7, 1.2]], 30); brand.mesh.visible = false; g.add(brand.mesh);
  const knall = new T.Sprite(new T.SpriteMaterial({ color: '#bfeeff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: scheibe() })); knall.position.copy(huelle.position); knall.visible = false; knall.renderOrder = 7; g.add(knall);
  const K = {
    licht: 1, get aus() { return ende >= 1; }, get offen() { return offen.filter(k => k >= 1).length; },
    klemme(n, k) { offen[n - 1] = k; b['klemme' + n].rotation.set(0, 0, 0); b['klemme' + n].userData.dreh.rotation.z = -1.05 * sanft(k); if (neu && k >= 1 && offen.every(q => q >= 1)) ende = 1; },
    takt(dt) {
      neu = false; zeit += dt; const n = offen.reduce((a, k) => a + Math.min(1, k), 0), alle = offen.every(k => k >= 1); if (alle && ende < 1) { const vor = ende; ende = Math.min(1, ende + dt / 5.5); if (vor < .8 && ende >= .8) { spiel.waffen?.ruetteln?.(1); spiel.klang.stoss(60, 'lowpass', 1, 2.4, 1.8, .9); spiel.klang.stoss(900, 'bandpass', .6, .9, 1.1, .8); f.zuenden(); spiel.melde('kernaus', raum.name); } }
      const w = alle ? Math.min(1, ende / .8) : n / 3 * .55, tot = ende >= .8; u.wut.value += (w - u.wut.value) * Math.min(1, dt * 2); u.kraft.value = tot ? Math.max(0, u.kraft.value - dt * 1.6) : 1 + w * .9 + .25 * w * Math.sin(zeit * 23); huelle.visible = u.kraft.value > .01;
      dreh += dt * (tot ? Math.max(0, 1 - (ende - .8) * 5) : 1) * (.7 + 5 * w); for (const [i, s] of [[1, 1], [2, -1.3]]) { const r = b['kernring' + i].userData.dreh.rotation; r.set(Math.sin(dreh * .37 * s) * (.5 + w), dreh * s, Math.cos(dreh * .29) * (.4 + w)); }
      b.kern.visible = !tot; b.kern.userData.dreh.rotation.y = -dreh; const g2 = tot ? 0 : (.82 + .18 * Math.sin(zeit * 2.1)) * (1 + w * .7 * Math.sin(zeit * 31) * Math.sin(zeit * 11)); K.licht = tot ? .06 + .10 * Math.sin(zeit * 9) * Math.sin(zeit * 5.3) : g2;
      const q = tot && ende < 1 ? (ende - .8) * 5 : 0; knall.visible = q > 0; knall.scale.setScalar(2 + q * 15); knall.material.opacity = (1 - q) * 1; brand.mesh.visible = tot; brand.uniforms.kraft.value = .9;
      if (n > 0 && !tot && zeit > naechst) { naechst = zeit + .3 + Math.random() * 1.6 / (1 + n); f.zuenden(); spiel.laeuft && spiel.klang.funke(); } f.takt(dt);
    },
  };
  return K;
}
let bild; function scheibe() { if (bild) return bild; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), v = x.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, '#fff'); v.addColorStop(.25, 'rgba(180,230,255,.7)'); v.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = v; x.fillRect(0, 0, 128, 128); return bild = new T.CanvasTexture(c); }
