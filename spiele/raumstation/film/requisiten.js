// Requisiten der Zwischenszenen, die in den Räumen stehen: Eddas Tafel, Kajas Rekorder.
import * as T from '../three.min.js';
import { Bau } from './bau.js';
import { Schreiber } from './schreiben.js';
import { handschuh } from './draussen.js';

/** Tafel mit Schrift, die entsteht, und Eddas Hand mit Kreide. Mitte im Ursprung, Schrift zeigt nach +z. */
export function tafel(stoff, zeilen) {
  const schreiber = new Schreiber(zeilen, { lage: { links: .12, oben: .72, hoehe: .17, abstand: .26 } });
  const brett = new T.Group(), rahmen = new Bau(); rahmen.stil({ f: '#6b4a2c', tafel: 0, rau: .7, met: 0 }); for (const s of [-1, 1]) { rahmen.kasten(0, s * .108, 0, .44, .016, .018, .004); rahmen.kasten(s * .212, 0, 0, .016, .216, .018, .004); } rahmen.stil({ f: '#14181a', tafel: 0, rau: .75, met: 0 }); rahmen.kasten(0, 0, -.004, .42, .21, .006); brett.add(rahmen.netz(stoff));
  const flaeche = new T.Mesh(new T.PlaneGeometry(.41, .205), new T.ShaderMaterial({ uniforms: { bild: { value: schreiber.tex }, hell: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D bild; uniform float hell; varying vec2 vU; void main(){ float k = texture2D(bild, vU).r; gl_FragColor = vec4((vec3(.010, .013, .014) + vec3(.62, .60, .54) * k) * hell * (.75 + .4 * vU.x), 1.); }' })); flaeche.position.z = .003; brett.add(flaeche);
  const hand = new T.Group(), h = new Bau(); h.stil({ f: '#86624e', tafel: 0, rau: .9, met: 0 }); h.sdf(handschuh, [-2, -1, -5], [21, 16, 32], .42); h.stil({ f: '#4d5348', tafel: 0, rau: .85 }); h.zwischen([7.6, 6.5, 12], [15, 10, 30], l => h.dreh([[3.6, 0], [4, .4], [4.2, 1.4], [4.1, 4], [4.6, 4.4], [5.2, l * .6], [5.7, l]], 26)); h.stil({ f: '#e6e2d6', tafel: 0, rau: .95 }); h.rohr([-.5, -1.2, .6], [1.6, 4.4, -.8], .42, 12); const hm = h.netz(stoff); hm.position.set(.5, 1.2, -.6); hand.add(hm); hand.scale.setScalar(.0088); hand.rotation.set(1.35, 0, -.35, 'ZXY'); brett.add(hand);
  return { brett, hand, schreiber, hell: flaeche.material.uniforms.hell };
}

/** Kajas Rekorder: 12 x 7 x 3 cm, liegt auf dem Rücken, Schirm nach oben. bild(pegel, zeit) zeichnet die Tonspur. */
export function rekorder(stoff) {
  const g = new T.Group(), b = new Bau(); b.stil({ f: '#2b3032', tafel: 0, rau: .6, met: .2 }); b.kasten(0, .015, 0, .13, .03, .078, .008); b.stil({ f: '#c8551c', tafel: 0, rau: .7, met: 0 }); for (const s of [-1, 1]) b.kasten(s * .061, .016, 0, .012, .034, .082, .005);
  b.stil({ f: '#8d9290', tafel: 0, rau: .4, met: .6 }); for (let i = 0; i < 3; i++) b.kasten(-.03 + i * .022, .032, .026, .015, .006, .010, .002); b.stil({ f: '#ff3a1a', tafel: 0, em: 2.5 }); b.kasten(.042, .0315, .026, .006, .003, .006, .001); b.stil({ f: '#15181a', tafel: 0, rau: .8 }); b.rohr([.05, .015, -.036], [.05, .016, -.085], .004, 8, .003); g.add(b.netz(stoff));
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const s = new T.Mesh(new T.PlaneGeometry(.094, .036), new T.MeshBasicMaterial({ map: tex })); s.material.color.setScalar(1.6); s.rotation.x = -Math.PI / 2; s.position.set(0, .0305, -.012); g.add(s);
  const spur = new Float32Array(64); let alt = -1;
  return { gruppe: g, bild(pegel, t, text = 'K. VOSS') { const i = Math.floor(t * 20); if (i !== alt) { alt = i; spur.copyWithin(0, 1); spur[63] = pegel * (.5 + .5 * Math.sin(i * 7.7) ** 2); } x.fillStyle = '#04100f'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#7fe6e0'; x.font = '600 20px Saira, sans-serif'; x.fillText(text, 10, 22); x.textAlign = 'right'; x.fillText('TAG 212', 246, 22); x.textAlign = 'left'; for (let k = 0; k < 64; k++) { const h = 1 + spur[k] * 30; x.fillRect(k * 4, 60 - h, 2.4, h * 2); } tex.needsUpdate = true; } };
}
