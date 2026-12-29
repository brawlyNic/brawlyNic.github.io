// Der Quarantäneschild über Nyx: Netz am Himmel, je Schildwerk eine Säule aus Licht. Fällt ein Werk, erlischt seine Säule und der Schild wird löchrig.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { KRUEMMUNG, FLACH } from './licht.js';

export function schild(orte) {              // orte: [{ id, x, y, z }]
  const gruppe = new T.Group(), kraft = { value: 1 }, stoss = { value: 0 }, saeulen = {};
  const kuppel = new T.Mesh(new T.SphereGeometry(560, 64, 24, 0, 6.2832, 0, 1.62), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, uniforms: { zeit: allgemein.zeit, kraft, stoss },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }',
    fragmentShader: `uniform float zeit, kraft, stoss; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec4 wabe(vec2 p){ vec2 s = vec2(1., 1.7320508); vec4 c = floor(vec4(p, p - vec2(.5, 1.)) / s.xyxy) + .5; vec4 q = vec4(p - c.xy * s, p - (c.zw + .5) * s); return dot(q.xy, q.xy) < dot(q.zw, q.zw) ? vec4(q.xy, c.xy) : vec4(q.zw, c.zw + .5); }
      void main(){ vec3 d = normalize(vP); float y = max(d.y, .02); vec2 p = d.xz / (y + .34) * 6.; vec4 w = wabe(p); vec2 a = abs(w.xy); float r = max(a.x, dot(a, vec2(.5, .8660254))), z = h(w.zw);
        float an = step(z, kraft * 1.02), puls = .5 + .5 * sin(zeit * .5 + z * 20.), welle = smoothstep(.10, .0, abs(fract(length(p) * .05 - zeit * .035) - .5) - .02);
        float kante = smoothstep(.455, .5, r), flaeche = .05 + .10 * puls * step(.7, h(w.zw + 7.)), flackern = kraft < .99 ? step(.2, h(vec2(floor(zeit * 14.), z))) : 1.;
        vec3 c = mix(vec3(.05, .34, .46), vec3(.55, .22, .10), stoss) * (kante * (.035 + .30 * welle * (.4 + .6 * puls)) + flaeche * .10 + stoss * kante * 1.4) * an * mix(1., flackern, .35);
        gl_FragColor = vec4(c * smoothstep(.0, .22, d.y) * smoothstep(0., .15, kraft), 1.); }` }));
  kuppel.frustumCulled = false; kuppel.renderOrder = -1; kuppel.userData.ohneSpiegel = true; gruppe.add(kuppel);
  const geo = new T.CylinderGeometry(1, 1, 1, 20, 60, true); geo.translate(0, .5, 0);
  for (const o of orte) {
    const u = { zeit: allgemein.zeit, an: { value: 1 }, mitte: { value: new T.Vector3() } }, m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: u,
      vertexShader: `uniform vec3 mitte; varying vec2 vU; varying float vD; varying vec3 vN, vV; void main(){ vU = uv; float d = distance(mitte.xz, cameraPosition.xz); vD = d; float r = 1.5 + d * .0045 + uv.y * 2.; vec3 p = mitte + vec3(position.x * r, position.y * 1500., position.z * r); float k = max(0., d - ${FLACH.toFixed(1)}); p.y -= k * k * ${KRUEMMUNG.toFixed(9)};
        vec4 v = viewMatrix * vec4(p, 1.); vN = mat3(viewMatrix) * vec3(position.x, 0., position.z); vV = -v.xyz; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float zeit, an; varying vec2 vU; varying float vD; varying vec3 vN, vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))), y = vU.y * 1500., s = .75 + .25 * sin(y * .06 - zeit * 5.) * sin(y * .013 - zeit * 1.7);
        gl_FragColor = vec4((vec3(.10, .62, .85) * pow(f, 1.5) + vec3(.7, .95, 1.) * pow(f, 9.) * 1.1) * s * an * (1. - smoothstep(.55, 1., vU.y)) * .85, 1.); }` }));
    m.frustumCulled = false; m.renderOrder = 2; m.userData.ohneSpiegel = true; gruppe.add(m); saeulen[o.id] = { netz: m, u, o, soll: 1 };
  }
  return {
    gruppe, kraft, saeulen, stoss,
    /** aus: Menge der zerstörten Werke, sofort: ohne Übergang */
    stand(aus, sofort) { for (const id in saeulen) { saeulen[id].soll = aus.has(id) ? 0 : 1; if (sofort) saeulen[id].u.an.value = saeulen[id].soll; } this.soll = 1 - aus.size / orte.length; if (sofort) kraft.value = this.soll; else stoss.value = 1; }, soll: 1,
    takt(dt, nah) { stoss.value *= Math.exp(-dt * .5); kraft.value += (this.soll - kraft.value) * Math.min(1, dt * .8); kuppel.visible = kraft.value > .01; for (const id in saeulen) { const s = saeulen[id]; s.u.an.value += (s.soll - s.u.an.value) * Math.min(1, dt * 1.2); s.netz.visible = s.u.an.value > .01; const [x, z] = nah(s.o.x, s.o.z); s.u.mitte.value.set(x, s.o.y, z); } },
  };
}
