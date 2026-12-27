// Reaktor: leuchtende Plasmasäule im Kern, Wasser in der Grube, Hitzedunst, Klappen und Stäbe zum Bedienen.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { dampf, funken, wasser } from '../effekte.js';

let saeule, funke, warn, zeit = 0, naechstes = 4;
function plasma() {
  return new T.Mesh(new T.CylinderGeometry(1.02, 1.02, 5.7, 40, 1, true), new T.ShaderMaterial({
    uniforms: { zeit: allgemein.zeit, last: { value: .3 } }, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'varying vec2 vU; varying vec3 vN, vB; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vB = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float zeit, last; varying vec2 vU; varying vec3 vN, vB;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float wert(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = vec2(mod(i.x, w), i.y), b = vec2(mod(i.x + 1., w), i.y); return mix(mix(h21(a), h21(b), f.x), mix(h21(a + vec2(0, 1)), h21(b + vec2(0, 1)), f.x), f.y); }
      void main(){
        float r = abs(dot(normalize(vN), normalize(vB))), t = zeit * (1.2 + 2.6 * last);
        float n = wert(vec2(vU.x * 8. + 0., vU.y * 5. - t), 8.) * .5 + wert(vec2(vU.x * 20., vU.y * 13. - t * 2.1), 20.) * .32 + wert(vec2(vU.x * 44., vU.y * 26. - t * 3.7), 44.) * .18;
        float faden = pow(1. - abs(n * 2. - 1.), 5.), kern = pow(r, 2.4), band = .75 + .25 * sin(vU.y * 60. - t * 5.);
        vec3 kalt = mix(vec3(.03, .30, .62), vec3(.55, 1.5, 1.9), kern), heiss = mix(vec3(.75, .16, .02), vec3(2.4, 1.15, .4), kern);
        vec3 c = mix(kalt, heiss, smoothstep(.45, 1., last)) * (.10 + .62 * n * n * band + 1.25 * faden) * (.62 + .9 * last);
        gl_FragColor = vec4(c, 1.); }`,
  }));
}
export default {
  titel: 'Reaktor', untertitel: 'Kern 1, Kühlung gestört',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe;
    saeule = plasma(); saeule.position.fromArray(p.kern); saeule.userData.fest = 'glas'; g.add(saeule);
    const w = wasser(5.5, '#0a3440'); w.position.fromArray(p.wasser); g.add(w);
    const glas = new T.Mesh(new T.PlaneGeometry(7.6, 1.9), new T.MeshBasicMaterial({ color: '#ffd9a8', transparent: true, opacity: .05, side: T.DoubleSide, depthWrite: false }));
    glas.position.fromArray(p.glas); glas.rotation.y = -Math.PI / 2; glas.renderOrder = 2; glas.userData.fest = 'glas'; g.add(glas);
    // Eddas Schrift in Fett, aus der Aufklebertafel des Raums (Platz 'fett' in reaktor.atlas.json)
    const form = new T.PlaneGeometry(2.3, 1.44), uv = form.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (1024 + 640 * uv.getX(i)) / 2048, (512 + 400 * (1 - uv.getY(i))) / 1024);
    const fett = new T.Mesh(form, new T.MeshBasicMaterial({ map: raum.tafeln.kleber, color: '#b9b29c', transparent: true, depthWrite: false })); fett.position.fromArray(p.glas).add(new T.Vector3(-.02, .02, 0)); fett.rotation.y = -Math.PI / 2; fett.renderOrder = 3; g.add(fett);
    funke = funken([-7, 3.2, -1.5]); const d = dampf(p.dampf); for (const o of [funke.mesh, d]) { o.renderOrder = 3; o.userData.ohneSpiegel = true; g.add(o); }
    warn = spiel.warnlampe; warn.position.set(0, 4.2, -10); warn.intensity = 34;
    /** Auslastung des Kerns, 0 bis 1: Farbe geht von Blau nach Orange, alles pulsiert schneller */
    raum.last = .3;
    /** Kühlklappe 1 bis 3 umlegen, k von 0 bis 1 */
    raum.klappe = (n, k) => { raum.beweglich['kuehlung' + n].userData.dreh.rotation.x = k * 2.1; };
    /** Brennstab 1 bis 3 aus dem Gestell ziehen, k von 0 bis 1; ab 1 ist er weg */
    raum.stab = (n, k) => { const s = raum.beweglich['stab' + n]; s.position.y = s.userData.schub.y * k; s.visible = k < 1; };
    /** Steuerstab am Pult herausziehen, k von 0 bis 1 */
    raum.steuerstab = k => { const s = raum.beweglich.steuerstab; s.position.y = s.userData.schub.y * k; };
  },
  takt(dt, spiel, raum) {
    zeit += dt; const l = raum.last; saeule.material.uniforms.last.value = l;
    allgemein.flackern.value = .78 + .14 * Math.sin(zeit * (2 + 5 * l)) + .08 * Math.sin(zeit * 17) + .3 * l;
    if (zeit > naechstes) { naechstes = zeit + 3 + Math.random() * 8; funke.zuenden(); if (spiel.laeuft) spiel.klang.funke(); }
    funke.takt(dt); const w = zeit * 2.6; warn.target.position.set(warn.position.x + Math.sin(w) * 4, 1.5, warn.position.z + 3 + Math.cos(w) * 4); warn.target.updateMatrixWorld();
  },
};
