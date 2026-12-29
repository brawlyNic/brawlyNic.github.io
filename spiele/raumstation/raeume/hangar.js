// Hangar 1: Kraftfeld vor Nyx IV, die Lumen auf ihren Federbeinen, Glut der Atmosphäre, pulsierender Chor.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { weltall, dampf } from '../effekte.js';

let all, feld, warn, aussen = null, vorher = null, zeit = 0;
function kraftfeld(b, h) {
  const form = new T.Shape(), s = 1.8; form.moveTo(-b, 0); form.lineTo(-b, h - s); form.lineTo(-b + s, h); form.lineTo(b - s, h); form.lineTo(b, h - s); form.lineTo(b, 0);
  return new T.Mesh(new T.ShapeGeometry(form), new T.ShaderMaterial({
    uniforms: { zeit: allgemein.zeit, glut: { value: .3 }, mass: { value: new T.Vector2(b, h) } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: 'varying vec2 vP; varying vec3 vW; void main(){ vP = position.xy; vec4 p = modelMatrix * vec4(position, 1.); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform float zeit, glut; uniform vec2 mass; varying vec2 vP; varying vec3 vW;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float wert(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 q = vP * 2.2, r = vec2(1., 1.732), a = mod(q, r) - r * .5, b = mod(q - r * .5, r) - r * .5, g = dot(a, a) < dot(b, b) ? a : b; vec2 id = q - g; g = abs(g);
        float kante = smoothstep(.055, .0, .5 - max(dot(g, vec2(.5, .866)), g.x)), rand = min(mass.x - abs(vP.x), min(vP.y, mass.y - vP.y));
        float welle = smoothstep(.72, 1., wert(vP * .35 + vec2(zeit * .25, -zeit * .4))), schimmer = .35 + .65 * h21(floor(id * 3.) + floor(zeit * 1.5));
        float nah = smoothstep(7., 1., distance(cameraPosition, vW));
        vec3 c = vec3(.16, .62, 1.) * (kante * (.05 + .35 * welle * schimmer + .5 * nah) + .35 * exp(-rand * 2.6) + .012);
        float f = wert(vec2(vP.x * .5, vP.y * .32 - zeit * 2.6)) * .6 + wert(vec2(vP.x * 1.3, vP.y * .8 - zeit * 5.)) * .4;       // Glut der Atmosphäre leckt von unten
        c += vec3(2.2, .62, .13) * pow(f, 2.2) * smoothstep(mass.y * (.25 + glut), 0., vP.y) * glut * 1.6;
        gl_FragColor = vec4(c, 1.); }`,
  }));
}
export default {
  titel: 'Hangar 1', untertitel: 'Außentor verklemmt, Kraftfeld hält',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe, [b, h, z] = p.torrahmen, B = raum.beweglich, weich = k => k * k * (3 - 2 * k);
    all = weltall(spiel.bilder.planet, { ort: [-26, -40, -92], radius: 60 }); g.add(all.gruppe); all.takt(0);
    feld = kraftfeld(b, h); feld.position.set(0, .1, z - .1); feld.renderOrder = 2; feld.userData.fest = 'glas'; feld.userData.ohneSpiegel = true; g.add(feld);
    const d = dampf(p.dampf); d.renderOrder = 3; d.userData.ohneSpiegel = true; g.add(d);
    warn = spiel.warnlampe; warn.position.set(b + .7, h + 1.3, z + .7); warn.intensity = 40;
    /** Glut vor dem Tor, 0 bis 1: wie tief die Station schon in der Atmosphäre ist */
    raum.glut = .3;
    /** Halteklammer 1 oder 2 aufklappen, k von 0 bis 1 */
    raum.klammer = (n, k) => { raum.beweglich['klammer' + n].userData.dreh.rotation.x = -k * 1.15; };
    /** Außentor hochkurbeln, k von 0 (klemmt knapp 2 m über dem Boden) bis 1: das untere Blatt nimmt die oberen mit. Offen, solange niemand es schließt */
    raum.tor = k => { const s = B.tor1.userData.schub.y * weich(k); for (const n of [1, 2, 3]) B['tor' + n].position.y = Math.max(0, s - (n - 1) * 2.15); B.torhebel.userData.dreh.rotation.x = Math.min(1, k * 1.05) * 1.7 - .5 * Math.max(0, Math.sin(k * 40)) * (k < 1 ? 1 : 0); };
    raum.tor(1);
    /** Kühlkreis der Lumen flicken, k von 0 bis 1: der Flicken wandert ans Rohr, dann lässt der Dampf nach */
    const leck = dampf(p.leck); leck.renderOrder = 3; leck.userData.ohneSpiegel = true; g.add(leck);
    raum.kuehlkreis = k => { B.flicken.position.copy(B.flicken.userData.schub).multiplyScalar(weich(Math.min(1, k * 2))); leck.userData.kraft.value = 1 - Math.max(0, k * 2 - 1); leck.visible = k < 1; };
    raum.kuehlkreis(0);
  },
  async betreten(spiel, raum) {
    // Die Lumen stammt aus den Zwischenszenen und hat ein eigenes Material mit Sonne, Umgebungsschein und vier Lampen
    try {
      const m = await import('../film/draussen.js'); if (spiel.raum !== raum) return; aussen = m;
      const l = m.licht; vorher = { r: l.sonne.value, f: l.sonneFarbe.value.clone(), p: l.planetRichtung.value.clone(), q: l.planetFarbe.value.clone(), a: l.schattenAn.value };
      l.sonne.value = new T.Vector3(-.12, .16, -1).normalize(); l.sonneFarbe.value.setRGB(1.2, 1.7, 2.3); l.planetRichtung.value.set(.1, 1, .1).normalize(); l.planetFarbe.value.setRGB(.34, .38, .42); l.schattenAn.value = 0;
      [[-3.4, 8.6, 4.5, 26], [9.2, 8, -1.5, 24], [-8.5, 8.6, -6, 24], [3, 1.0, 1.5, 9]].forEach((w, i) => { l.lampe.value.set(w, i * 4); l.lampeFarbe.value[i].setRGB(...(i < 3 ? [150, 140, 122] : [9, 9.5, 10])); });
      const s = m.lumen(m.huellenstoff(), { offen: true }); s.position.fromArray(raum.punkte.schiff); s.userData.fest = 'metall'; s.traverse(o => { o.userData.fest = 'metall'; o.frustumCulled = false; }); raum.gruppe.add(s); raum.lumen = s;
    } catch (f) { console.warn('Lumen fehlt', f); }
  },
  verlassen() {
    if (!aussen) return; const l = aussen.licht; l.sonne.value = vorher.r; l.sonneFarbe.value.copy(vorher.f); l.planetRichtung.value.copy(vorher.p); l.planetFarbe.value.copy(vorher.q); l.schattenAn.value = vorher.a; l.lampe.value.fill(0); aussen = null;
  },
  takt(dt, spiel, raum) {
    zeit += dt; all.takt(zeit); const g = raum.glut * (.75 + .25 * Math.sin(zeit * 3.1) * Math.sin(zeit * 1.7) + .12 * Math.sin(zeit * 13)); allgemein.flackern.value = g; feld.material.uniforms.glut.value = raum.glut;
    const w = zeit * 2.4; warn.target.position.set(warn.position.x + Math.sin(w) * 5, 2, warn.position.z + 4 + Math.cos(w) * 5); warn.target.updateMatrixWorld();
  },
};
