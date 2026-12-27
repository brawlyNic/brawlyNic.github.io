// Requisiten der Zwischenszenen, die in den Räumen stehen: Eddas Tafel, Kajas Rekorder.
import * as T from '../three.min.js';
import { Bau, wuerfeln } from './bau.js';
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

const leinwand = (b, h, malen) => { const c = document.createElement('canvas'); c.width = b; c.height = h; malen(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

/** Das Foto: zwei Kinder unter einem Baumhaus, eines mit Gipsarm. 15 x 11 cm, verblichen, eine Ecke geknickt. Bild zeigt nach +z. */
export function foto() {
  const tex = leinwand(1024, 750, g => {
    const z = wuerfeln(1987), P = (f, ...p) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }, K = (f, x, y, r, r2 = r, d = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, r2, d, 0, 7); g.fill(); }, S = (f, b, ...p) => { g.strokeStyle = f; g.lineWidth = b; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const h = g.createLinearGradient(0, 0, 0, 750); h.addColorStop(0, '#d8d3a8'); h.addColorStop(.55, '#e9d9a4'); h.addColorStop(.56, '#8f9a55'); h.addColorStop(1, '#5f7038'); g.fillStyle = h; g.fillRect(0, 0, 1024, 750);
    for (let i = 0; i < 90; i++) K(`rgba(${z(110, 150) | 0},${z(130, 160) | 0},${z(80, 110) | 0},.35)`, z(0, 1024), z(330, 430), z(30, 80), z(18, 50));
    P('#5d4631', [610, 760], [640, 420], [600, 60], [720, 60], [742, 420], [800, 760]); S('#5d4631', 34, [660, 260], [480, 150], [380, 60]); S('#5d4631', 30, [700, 230], [860, 130], [980, 90]); for (let i = 0; i < 26; i++) S(`rgba(40,28,18,${z(.15, .4)})`, z(2, 5), [z(630, 730), z(80, 300)], [z(630, 740), z(400, 740)]);
    P('#8a6a45', [440, 270], [930, 262], [930, 292], [440, 300]); P('#a07d52', [480, 120], [880, 112], [880, 266], [480, 272]); for (let i = 0; i < 9; i++) S('rgba(60,40,22,.5)', 3, [482 + i * 45, 122], [482 + i * 45, 270]); P('#6e4030', [440, 128], [670, 30], [925, 118]); P('#2c2118', [570, 160], [650, 158], [650, 262], [570, 264]); K('#2c2118', 780, 190, 32); S('#7d5f3d', 9, [520, 300], [505, 640]); S('#7d5f3d', 9, [572, 300], [563, 640]); for (let i = 0; i < 9; i++) S('#7d5f3d', 8, [520 - i * 1.7, 330 + i * 36], [572 - i * 1.1, 329 + i * 36]);
    for (let i = 0; i < 520; i++) { const a = z(0, 6.3), r = Math.sqrt(z()) * 330, x = 690 + Math.cos(a) * r * 1.4, y = -10 + Math.sin(a) * r * .46; K(`rgba(${z(70, 170) | 0},${z(95, 165) | 0},${z(40, 80) | 0},${z(.35, .8)})`, x, y, z(10, 30), z(7, 18), z(0, 3)); }
    const kind = (x, y, m, hemd, hose, haar, zopf, gips) => {
      K('rgba(30,35,15,.4)', x + 20 * m, y + 6, 74 * m, 13 * m); S('#c99a78', 21 * m, [x - 19 * m, y - 70 * m], [x - 21 * m, y - 10 * m]); S('#c99a78', 21 * m, [x + 19 * m, y - 70 * m], [x + 23 * m, y - 10 * m]); S('#463a32', 24 * m, [x - 23 * m, y - 4 * m], [x - 34 * m, y]); S('#463a32', 24 * m, [x + 24 * m, y - 4 * m], [x + 36 * m, y]);
      P(hose, [x - 38 * m, y - 124 * m], [x + 38 * m, y - 124 * m], [x + 42 * m, y - 56 * m], [x + 4 * m, y - 56 * m], [x, y - 90 * m], [x - 4 * m, y - 56 * m], [x - 42 * m, y - 56 * m]); P(hemd, [x - 30 * m, y - 214 * m], [x + 30 * m, y - 214 * m], [x + 50 * m, y - 190 * m], [x + 40 * m, y - 116 * m], [x - 40 * m, y - 116 * m], [x - 50 * m, y - 190 * m]);
      if (gips) { S(hemd, 25 * m, [x - 42 * m, y - 196 * m], [x - 58 * m, y - 156 * m]); S('#f1ede2', 31 * m, [x - 57 * m, y - 150 * m], [x + 8 * m, y - 140 * m]); S('#7b8fae', 5 * m, [x - 40 * m, y - 200 * m], [x + 4 * m, y - 142 * m]); S('#5c7fae', 3 * m, [x - 42 * m, y - 150 * m], [x - 30 * m, y - 142 * m], [x - 20 * m, y - 151 * m]); K('#c99a78', x + 26 * m, y - 138 * m, 11 * m); S(hemd, 24 * m, [x + 42 * m, y - 196 * m], [x + 58 * m, y - 156 * m]); S('#c99a78', 16 * m, [x + 58 * m, y - 154 * m], [x + 54 * m, y - 106 * m]); } else { S(hemd, 24 * m, [x - 42 * m, y - 196 * m], [x - 84 * m, y - 176 * m]); S('#c99a78', 16 * m, [x - 84 * m, y - 176 * m], [x - 126 * m, y - 186 * m]); S(hemd, 24 * m, [x + 42 * m, y - 196 * m], [x + 60 * m, y - 154 * m]); S('#c99a78', 16 * m, [x + 60 * m, y - 154 * m], [x + 30 * m, y - 120 * m]); }
      S('#c99a78', 21 * m, [x, y - 212 * m], [x, y - 228 * m]); if (zopf) { K(haar, x + 40 * m, y - 262 * m, 13 * m, 26 * m, -.5); } K(haar, x, y - 268 * m, 42 * m, 44 * m); K('#d3a583', x, y - 256 * m, 33 * m, 37 * m); P(haar, [x - 38 * m, y - 266 * m], [x - 30 * m, y - 304 * m], [x + 30 * m, y - 304 * m], [x + 38 * m, y - 266 * m], [x + 10 * m, y - 280 * m], [x - 14 * m, y - 277 * m]); K('#33251c', x - 12 * m, y - 256 * m, 3.6 * m); K('#33251c', x + 12 * m, y - 256 * m, 3.6 * m); S('#8a4a3c', 3.4 * m, [x - 12 * m, y - 238 * m], [x, y - 233 * m], [x + 12 * m, y - 238 * m]);
    };
    kind(392, 690, 1.16, '#b9573b', '#4b5d78', '#3a261b', true, false); kind(220, 704, .98, '#c9a642', '#6b5a48', '#4a3022', false, true);
    for (let i = 0; i < 260; i++) S(`rgba(${z(80, 130) | 0},${z(105, 145) | 0},${z(45, 70) | 0},.7)`, 2.4, [z(0, 1024), 752], [z(0, 1024) * .02 + i * 4, z(706, 738)]);
    g.filter = 'blur(2.6px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; for (let i = 0; i < 9000; i++) { g.fillStyle = z() < .5 ? 'rgba(20,12,5,.10)' : 'rgba(255,240,210,.12)'; g.fillRect(z(0, 1024), z(0, 750), z(1, 3), z(1, 3)); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f3ddb4'; g.fillRect(0, 0, 1024, 750); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(70,46,30,.55)'; g.fillRect(0, 0, 1024, 750); g.globalCompositeOperation = 'source-over';
    const w = g.createRadialGradient(512, 375, 300, 512, 375, 660); w.addColorStop(0, 'rgba(40,20,5,0)'); w.addColorStop(1, 'rgba(40,20,5,.5)'); g.fillStyle = w; g.fillRect(0, 0, 1024, 750); for (let i = 0; i < 40; i++) S(`rgba(255,245,225,${z(.05, .3)})`, z(.6, 1.6), [z(0, 1024), z(0, 750)], [z(0, 1024), z(0, 750)]); S('rgba(255,250,235,.55)', 3, [905, 750], [1024, 628]); g.strokeStyle = '#eee6d2'; g.lineWidth = 58; g.strokeRect(0, 0, 1024, 750);
  });
  const geo = new T.PlaneGeometry(.15, .11, 14, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .075, y = p.getY(i) / .055; p.setZ(i, .004 * x * x + .012 * Math.max(0, x - y - 1.45) ** 1.3); } geo.computeVertexNormals();
  return new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: .38, metalness: 0, side: T.DoubleSide }));
}

/** Ein Teller, zwei Tage alt: angetrocknete Nudeln, Gabel. Durchmesser 24 cm. */
export function teller(stoff) {
  const b = new Bau(), z = wuerfeln(212); b.stil({ f: '#b9bdb8', tafel: 0, rau: .28, met: 0 }); b.dreh([[.06, 0], [.075, .004], [.118, .018], [.120, .020], [.117, .0215], [.076, .009], [.0, .008]], 40);
  for (let i = 0; i < 110; i++) { b.stil({ f: ['#8a6a3a', '#9a7440', '#6d4a26'][z(0, 3) | 0], tafel: 0, rau: .55 }); let a = z(0, 6.28), r = z() * z(.01, .044), x = Math.cos(a) * r - .012, y = Math.sin(a) * r, d = z(0, 6.28), h = .012 + (1 - r / .05) * .016 * z(.4, 1); const l = []; for (let k = 0; k < 8; k++) { l.push([x, h + .003 * Math.sin(k + i), y]); d += z(-.7, .7); x += Math.cos(d) * .009; y += Math.sin(d) * .009; } b.leitung(l, .0021, 6); }
  for (let i = 0; i < 26; i++) { b.stil({ f: z() < .6 ? '#5a1f12' : '#2f3a1a', tafel: 0, rau: .5 }); const a = z(0, 6.28), r = z(0, .055), g = z(.004, .010); b.kasten(Math.cos(a) * r - .01, .016 + z(0, .012), Math.sin(a) * r, g, g * .6, g, g * .25); }
  b.stil({ f: '#9aa0a2', tafel: 0, rau: .25, met: .9 }); b.leitung([[.04, .022, .03], [.09, .024, .055], [.165, .012, .095]], .0032, 8); for (let i = 0; i < 4; i++) b.rohr([.04 + i * .0022, .022, .03 - i * .0034], [.012 + i * .0022, .020, .016 - i * .0034], .0011, 6);
  return b.netz(stoff);
}

/** Funkpult mit Sendebalken (Tag 212). bild(k, stueck): k = 0..1 gesendet; stueck = Lücken im Signal. Schirm nach +z. */
export function funkpult(stoff) {
  const g = new T.Group(), b = new Bau(), z = wuerfeln(77); b.stil({ f: '#4a5154', tafel: .25, met: .4 }); b.kasten(0, .20, 0, .62, .40, .26, .02); b.stil({ f: '#23282a', tafel: 0, rau: .7 }); b.kasten(-.07, .23, .125, .40, .26, .02, .008); for (let i = 0; i < 3; i++) { b.stil({ f: '#8d9290', tafel: 0, rau: .4, met: .7 }); b.bei(.225, .32 - i * .085, .135, 1.571, 0, 0, q => q.dreh([[.024, 0], [.024, .014], [.019, .024], [0, .024]], 20)); }
  for (let i = 0; i < 10; i++) { b.stil(z() < .4 ? { f: '#ff7a2a', em: 2.2, tafel: 0 } : { f: '#6f7678', tafel: 0, met: .5 }); b.kasten(-.25 + i * .04, .062, .135, .022, .022, .012, .003); } b.stil({ f: '#1b1e20', tafel: 0, rau: .8 }); b.leitung([[-.30, .1, .1], [-.36, .05, .18], [-.34, .02, .30], [-.27, .03, .36]], .006, 8); b.bei(-.24, .035, .38, 1.35, .5, 0, q => q.kasten(0, 0, 0, .055, .12, .035, .012)); g.add(b.netz(stoff));
  const c = document.createElement('canvas'); c.width = 768; c.height = 480; const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(.37, .23), new T.MeshBasicMaterial({ map: tex })); m.position.set(-.07, .23, .137); g.add(m);
  const L = [[.13, .21], [.27, .44], [.50, .63], [.70, .78], [.84, .93]];      // was unterwegs verloren geht
  return { gruppe: g, schirm: m, bild(k, { pegel = 0, t = 0, fehler = 0 } = {}) { x.fillStyle = '#061012'; x.fillRect(0, 0, 768, 480); x.fillStyle = '#8fdfe0'; x.font = '600 34px Saira, sans-serif'; x.fillText(k > 0 ? 'SENDEN' : 'AUFNAHME', 36, 62); x.textAlign = 'right'; x.fillStyle = '#5f9698'; x.fillText('TAG 212   AN: J. VOSS', 732, 62); x.textAlign = 'left';
    for (let i = 0; i < 116; i++) { const q = i / 116, weg = k > 0 && q < k && L.some(([a, e]) => q > a && q < e), h = (8 + 96 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .43 + 1) * Math.sin(i * .11 + .5))) * (k > 0 ? 1 : i > 112 ? pegel : .9) * (weg ? .06 : 1); x.fillStyle = weg ? '#ff4a26' : k > 0 && q < k ? '#c8ffff' : '#3d7476'; x.fillRect(36 + i * 6, 215 - h, 3.6, h * 2); }
    x.strokeStyle = '#5f9698'; x.lineWidth = 3; x.strokeRect(36, 356, 696, 34); x.fillStyle = fehler ? '#ff5a30' : '#8fdfe0'; x.fillRect(42, 362, 684 * k, 22); x.font = '600 30px Saira, sans-serif'; if (k > 0) x.fillText(fehler ? (Math.sin(t * 9) > 0 ? 'STÖRUNG. SIGNAL UNVOLLSTÄNDIG' : '') : Math.round(k * 100) + ' %', 36, 440); else if (Math.sin(t * 6) > 0) { x.fillStyle = '#ff5a30'; x.beginPath(); x.arc(50, 430, 12, 0, 7); x.fill(); } tex.needsUpdate = true; } };
}

/** Beschlagene Scheibe, auf die Edda mit Schmierfett schreibt. Ansicht von +z; sie schreibt von innen in Spiegelschrift. */
export function schreibscheibe(breite, hoehe, saetze, { dick = 11, lage = { links: .09, oben: .66, hoehe: .125, abstand: .21 } } = {}) {
  const schreiber = saetze.map(zeilen => new Schreiber(zeilen, { fett: true, dick, breite: 1024, hoehe: Math.round(1024 * hoehe / breite), lage }));
  const u = { bild: { value: schreiber[0].tex }, wisch: { value: 0 }, dicht: { value: .7 }, licht: { value: new T.Color(.5, .08, .05) }, zeit: { value: 0 } };
  const m = new T.Mesh(new T.PlaneGeometry(breite, hoehe), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform sampler2D bild; uniform float wisch, dicht, zeit; uniform vec3 licht; varying vec2 vU;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){ float n = r(vU * 5.) * .5 + r(vU * 13.) * .3 + r(vU * 60.) * .2, laeufer = smoothstep(.93, .97, r(vec2(vU.x * 70., vU.y * 2.2 + zeit * .02))), w = smoothstep(wisch - .1, wisch, vU.x + .06 * sin(vU.y * 18.)); float bogen = .5 + .5 * sin((vU.y + vU.x * .3) * 60.);
  float dunst = dicht * (.55 + .6 * n) * (1. - .75 * laeufer) * mix(.42 + .2 * bogen, 1., w); vec3 c = licht * dunst * (.5 + .5 * vU.y); gl_FragColor = vec4(c, dunst * .86); }` })); m.renderOrder = 4;
  // Das Fett steht als eigene Fläche mit Tiefe da, damit die Tiefenschärfe es scharf lässt
  const fett = new T.Mesh(m.geometry, new T.ShaderMaterial({ uniforms: u, transparent: true, vertexShader: m.material.vertexShader, fragmentShader: `uniform sampler2D bild; uniform float wisch; uniform vec3 licht; varying vec2 vU;
void main(){ float s = texture2D(bild, vU).r, w = smoothstep(wisch - .1, wisch, vU.x + .06 * sin(vU.y * 18.)); s = mix(s * (.10 + .10 * sin((vU.y + vU.x * .3) * 60.)), s, w); if (s < .06) discard; gl_FragColor = vec4((vec3(.21, .185, .135) + licht * .6) * (.45 + .55 * s) * (.8 + .4 * sin(vU.x * 90. + sin(vU.y * 70.) * 2.) * sin(vU.y * 55.)), smoothstep(.06, .5, s)); }` })); fett.position.z = .004; fett.renderOrder = 5; m.add(fett);
  return { scheibe: m, schreiber, u, satz(i, k) { u.bild.value = schreiber[i].tex; return schreiber[i].bis(k); } };
}

/** Eddas Karte, 46 x 34 cm: die Station über Nyx IV, von Hand ergänzt. Bild zeigt nach +z. Der Planet liegt unten links bei (-.10, -.09). */
export function karte() {
  const tex = leinwand(1104, 816, g => {
    const z = wuerfeln(404), L = (f, b, ...p) => { g.strokeStyle = f; g.lineWidth = b; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, blau = '#29435a', rot = '#a3281a';
    g.fillStyle = '#c9bf9f'; g.fillRect(0, 0, 1104, 816); for (let i = 0; i < 46; i++) { L('rgba(41,67,90,.13)', 1.5, [i * 24, 0], [i * 24, 816]); L('rgba(41,67,90,.13)', 1.5, [0, i * 24], [1104, i * 24]); }
    g.strokeStyle = blau; g.lineWidth = 6; for (const r of [150, 128]) { g.beginPath(); g.ellipse(740, 270, r * 1.5, r * .62, -.12, 0, 7); g.stroke(); } L(blau, 26, [740, 110], [740, 440]); L('#c9bf9f', 14, [740, 114], [740, 436]); for (let i = 0; i < 8; i++) L(blau, 4, [728, 130 + i * 42], [752, 130 + i * 42]); L(blau, 7, [530, 292], [728, 275]); L(blau, 7, [752, 262], [950, 246]); g.lineWidth = 5; g.strokeRect(690, 440, 100, 58); g.strokeRect(700, 64, 80, 46);
    g.fillStyle = blau; g.font = '600 40px Saira, sans-serif'; g.fillText('EREBOS', 880, 120); g.font = '500 24px Saira, sans-serif'; g.fillText('ORBIT 412 km', 880, 154); g.fillText('REAKTOR', 806, 480);
    g.fillStyle = '#8c6a46'; g.beginPath(); g.arc(270, 610, 168, 0, 7); g.fill(); g.save(); g.clip(); for (let i = 0; i < 16; i++) L(`rgba(60,36,20,${z(.15, .4)})`, z(5, 20), [90, 450 + i * 22], [270, 462 + i * 22 + z(-9, 9)], [450, 446 + i * 22]); g.restore(); g.fillStyle = '#f0e6c8'; g.font = '700 50px Saira, sans-serif'; g.textAlign = 'center'; g.fillText('NYX IV', 270, 626);
    const b = []; for (let i = 0; i <= 26; i++) { const u = i / 26, x = 705 * (1 - u) ** 2 + 2 * 620 * u * (1 - u) + 432 * u * u, y = 505 * (1 - u) ** 2 + 2 * 690 * u * (1 - u) + 560 * u * u; b.push([x + z(-3, 3), y + z(-3, 3)]); } L(rot, 13, ...b); L(rot, 13, [486, 534], [432, 560], [482, 600]); for (let i = 0; i < 2; i++) { const p = []; for (let k = 0; k <= 30; k++) p.push([270 + Math.cos(k / 29 * 6.3) * (190 + i * 8 + z(-4, 4)), 610 + Math.sin(k / 29 * 6.3) * (184 + i * 7 + z(-4, 4))]); L(rot, 7, ...p); }
    for (const x of [368, 736]) { L('rgba(60,45,20,.35)', 5, [x, 0], [x + 3, 816]); L('rgba(255,250,225,.4)', 3, [x + 5, 0], [x + 8, 816]); } L('rgba(60,45,20,.3)', 5, [0, 408], [1104, 404]); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(50,30,12,${z(.02, .1)})`; g.beginPath(); g.ellipse(z(0, 1104), z(0, 816), z(8, 70), z(6, 50), z(0, 3), 0, 7); g.fill(); }
  });
  const geo = new T.PlaneGeometry(.46, .34, 18, 12), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .23, y = p.getY(i) / .17; p.setZ(i, .012 * Math.abs(((x + 1) * 1.5) % 1 - .5) + .008 * y * y * x - .02 * Math.max(0, x + y - 1.3)); } geo.computeVertexNormals();
  return new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: .9, metalness: 0, side: T.DoubleSide }));
}
