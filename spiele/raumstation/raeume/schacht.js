// Wartungsschacht: zwei Lüfter, die das Gegenlicht zerhacken, Blenden vor den Gittern, kaltes Licht aus den Schächten darüber.
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { dampf } from '../effekte.js';

let zeit = 0, rad = [], naechstes = 6, stoerung = 0;
const weich = k => k * k * (3 - 2 * k);
/** Lichtschein, der durch ein offenes Gitter in den Gang fällt */
function schein(farbe) {
  const g = new T.BufferGeometry(), p = [], a = [], ein = [[-.66, 1.04], [.66, 1.04], [.66, 1.96], [-.66, 1.96]], aus = [[-.95, .05], [.95, .05], [.95, 2.2], [-.95, 2.2]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const [q, z, w] of [[ein[i], .1, 1], [ein[j], .1, 1], [aus[j], 1.5, 0], [ein[i], .1, 1], [aus[j], 1.5, 0], [aus[i], 1.5, 0]]) { p.push(q[0], q[1], z); a.push(w); } }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('art', new T.Float32BufferAttribute(a, 1));
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { farbe: { value: new T.Color(farbe) }, k: { value: 0 }, zeit: allgemein.zeit }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: 'attribute float art; varying float vA; varying vec3 vO; void main(){ vA = art; vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 farbe; uniform float k, zeit; varying float vA; varying vec3 vO; void main(){ float s = .75 + .25 * sin(vO.y * 60.); gl_FragColor = vec4(farbe * k * vA * vA * s * .10, 1.); }' }));
  m.renderOrder = 3; m.userData.ohneSpiegel = true; m.visible = false; return m;
}
export default {
  titel: 'Wartungsschacht', untertitel: 'Zwischen Krankenstation und Befehlsstand',
  untergrund: () => 'gitter',
  aufbauen(spiel, raum) {
    const p = raum.punkte, g = raum.gruppe, B = raum.beweglich, d = dampf(p.dampf); d.renderOrder = 3; d.userData.ohneSpiegel = true; g.add(d);
    const wege = p.wege_vorn ||= p.wege; p.wege = wege;
    rad = [1, 2].map(n => { const l = B['luefter' + n], r = B[`luefter${n}_rad`]; l.userData.kern.add(r); return { l, r, ort: p['luefter' + n], tempo: 1, winkel: n }; });      // das Rad hängt am Einsatz und schwenkt mit
    const licht = ['#cfe6ff', '#54b8ff', '#ffb566'].map((f, i) => { const s = schein(f), q = p['klappe' + (i + 1)], links = i !== 1; s.position.set(q[0] + (links ? -.15 : .15), 0, q[2]); s.rotation.y = links ? Math.PI / 2 : -Math.PI / 2; g.add(s); return s; });
    /** Blende 1 bis 3 vor einem Gitter hochschieben, k von 0 bis 1 */
    raum.klappe = (n, k) => { const b = B['klappe' + n], s = licht[n - 1]; b.position.y = b.userData.schub.y * weich(k); s.visible = k > .02; s.material.uniforms.k.value = weich(k); };
    /** Lüfter 1 oder 2: bis k = 0,6 wird das Rad langsamer, dann schwenkt es auf. Frei ist der Weg erst bei k = 1 */
    raum.luefter = (n, k) => {
      const q = rad[n - 1]; q.tempo = Math.max(0, 1 - k / .6); q.l.userData.dreh.rotation.y = weich(Math.max(0, (k - .6) / .4)) * 1.43;
      raum.kasten['luefter' + n][6] = k < 1; raum.kasten[`luefter${n}_auf`][6] = k >= 1; if (n === 1) p.wege = k < 1 ? wege : wege.concat(p.wege2);
    };
    for (const n of [1, 2, 3]) raum.klappe(n, 0); for (const n of [1, 2]) raum.luefter(n, 0);
  },
  takt(dt, spiel, raum) {
    zeit += dt; if (zeit > naechstes) { stoerung = .2 + Math.random() * .8; naechstes = zeit + stoerung + 3 + Math.random() * 7; } stoerung -= dt;
    let hell = 1, nah = Infinity;
    for (const q of rad) {
      q.winkel += dt * 7.5 * q.tempo; q.r.userData.dreh.rotation.z = q.winkel; const a = Math.hypot(spiel.ich.x - q.ort[0], spiel.ich.z - q.ort[2]);
      if (a < nah) { nah = a; hell = .42 + .58 * Math.pow(Math.abs(Math.sin(q.winkel * 3)), .8); }      // sechs Flügel vor der Lampe
    }
    allgemein.flackern.value = stoerung > 0 && Math.sin(zeit * 61) * Math.sin(zeit * 37) > 0 ? hell * .2 : hell;
  },
};
