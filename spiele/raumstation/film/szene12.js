// s12_befehl: Im Befehlsstand meldet sich ein lebender Mensch von unten. 45 Sekunden, in Kapitel 8.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { Figur } from './leute.js';
import { Schreiber } from './schreiben.js';
import { buehne } from './ort.js';

// Koordinaten des Raums. Die Schirme liegen wie in werkzeug/raumstation/raeume/zentrale.py
const E = { ort: 'raum', buehne: true }, v = new T.Vector3(), PULT = [-3.7, 0, .9], DREH = 58 * Math.PI / 180, SCHRIFT = 23.4, ZOLL = [.92, .46];
const SATZ = ['EIN MENSCH.', 'ANTWORTE NICHT,', 'SONST FINDET', 'ES IHN.'];
/** Punkt am Funkpult in Raumkoordinaten: x nach rechts, z zur bedienenden Person */
const am = (x, y, z) => [PULT[0] + x * Math.cos(DREH) + z * Math.sin(DREH), y, PULT[2] - x * Math.sin(DREH) + z * Math.cos(DREH)];
/** Lautstärke der Stimme zur Zeit t, abgelesen aus s12_1.mp3 und s12_2.mp3. Bei anderen Aufnahmen neu ablesen */
const WORTE = [[9.35, 9.85], [10.35, 10.67], [10.8, 11.07], [11.75, 11.92], [12.02, 12.32], [12.35, 12.65], [12.7, 12.92], [16.55, 16.9], [16.95, 17.1], [17.25, 17.62], [17.78, 17.95], [18.25, 18.45], [18.5, 18.72], [18.8, 19.35], [19.47, 19.72], [19.77, 20.14]];
const stimme = t => { let a = .03; for (const [u, w] of WORTE) if (t > u && t < w) a = Math.max(a, Math.sin((t - u) / (w - u) * Math.PI) ** .6); return a; };
function spur() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const schrift = (px, s, x, y, farbe, seite = 'left') => { g.font = `700 ${px}px Saira, "Saira Condensed", sans-serif`; g.fillStyle = farbe; g.textAlign = seite; g.fillText(s, x, y); };
  return { tex, bild(t) {
    const da = rampe(t, 8.2, 8.9); g.fillStyle = '#04151b'; g.fillRect(0, 0, 1024, 512); g.fillStyle = da > .5 ? '#7a3417' : '#17323a'; g.fillRect(0, 0, 1024, 78); schrift(46, 'FUNK', 34, 56, '#f3dfc0'); schrift(40, da > .5 ? 'NYX-1' : 'KEIN SIGNAL', 990, 54, '#f3dfc0', 'right');
    g.strokeStyle = 'rgba(90,180,200,.16)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * 85.3, 90); g.lineTo(i * 85.3, 420); g.stroke(); } g.strokeStyle = da > .5 ? '#ffb070' : '#4d8794'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
    for (let x = 0; x <= 1024; x += 3) { const u = t - (1024 - x) / 1024 * 4.6, h = stimme(u) * da, n = Math.sin(u * 71) * .6 + Math.sin(u * 113.3 + 1) * .5 + Math.sin(u * 197.7) * .35; g[x ? 'lineTo' : 'moveTo'](x, 256 + n * (5 + 112 * h)); } g.stroke();
    schrift(38, da > .5 ? '1 Stimme, außerhalb der Station' : 'Alle Kanäle', 34, 478, '#cfe6ea'); tex.needsUpdate = true;
  } };
}
const FLACH = new T.PlaneGeometry(...ZOLL), VS = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
/** Schriftschirm: dunkles Glas mit Rauschen, darauf Eddas Handschrift. dicht = 0 lässt den Schirm darunter stehen */
const schriftstoff = (tex, dicht, un) => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { bild: { value: tex }, dicht: { value: dicht }, ...un }, vertexShader: VS, fragmentShader: `uniform sampler2D bild; uniform float dicht, an, zeit; varying vec2 u;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){ float s = texture2D(bild, u + vec2(.004 * step(.97, h(vec2(floor(u.y * 60.), floor(zeit * 14.)))), 0.)).r, z = .86 + .14 * sin(u.y * 700.); vec3 c = vec3(.012, .02, .024) + .02 * h(floor(u * vec2(320., 160.)) + floor(zeit * 24.)) + s * vec3(1.5, 1.42, 1.25) * z; gl_FragColor = vec4(c, an * max(dicht, smoothstep(.05, .5, s))); }` });
function grund(f, { von = [1.8, 3.1, 3.6], nach = [0, .9, 1.3], k = 9, farbe = [.70, .84, 1], winkel = .6 } = {}) {
  const t = f.t; f.spur.bild(t); f.an.value = +(t > SCHRIFT); f.zeit.value = t; f.schreiber.bis(t < SCHRIFT ? 0 : 1); f.scheinwerfer(von, nach, farbe, k, winkel); f.jona.gruppe.visible = t > 21 && t < 28.4; f.licht.visible = t > 34.4; f.sonne?.copy(t > 34.4 ? NACHT : f.tag);
}
export const s12 = {
  id: 's12_befehl', zeilen: [[9.2, 's12_1'], [16.4, 's12_2']],
  async vorbereiten(f) {
    const b = f.b = buehne(f, [0, 0, 0], 0, { hoehe: 1.3 }); f.spur = spur(); f.an = { value: 0 }; f.zeit = { value: 0 }; f.schreiber = new Schreiber(SATZ, { dick: 9, lage: { links: .08, oben: .77, hoehe: .125, abstand: .215 } });
    const lege = (stoff, m) => { const n = new T.Mesh(FLACH, stoff); n.matrixAutoUpdate = false; n.matrix.copy(m); n.renderOrder = 1; b.gruppe.add(n); return n; }, M = (x, y, z, dy = 0, dx = 0) => new T.Matrix4().compose(v.set(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(dx, dy, 0, 'YXZ')), new T.Vector3(1, 1, 1)), KIPP = -9 * Math.PI / 180;
    const vorn = (x, basis) => basis.clone().multiply(M(x, 1.27, -.2, 0, KIPP)).multiply(M(0, 0, .062)), funk = M(...PULT, DREH), un = { an: f.an, zeit: f.zeit }, voll = schriftstoff(f.schreiber.tex, 1, un), leicht = schriftstoff(f.schreiber.tex, .82, un);
    lege(new T.MeshBasicMaterial({ map: f.spur.tex, polygonOffset: true, polygonOffsetFactor: -2 }), vorn(-.529, funk)); lege(voll, vorn(.529, funk));
    for (const [x, s] of [[-4.15, voll], [-1.4, leicht], [1.4, leicht], [4.15, voll]]) for (const k of [-1, 1]) lege(s, vorn(k * .598, M(x, 0, -6.95)));
    lege(voll, M(0, 3.87, -2.3).multiply(M(0, 0, 1.72, 0, 12 * Math.PI / 180)).multiply(M(0, 0, .062)));
    const j = f.jona = new Figur('jona', 'steht', b.stoff, new T.Group()); j.gruppe.children[0].visible = false; const o = am(-1.25, 0, .74); b.dazu(j.gruppe, o[0], 0, o[2], DREH + Math.PI);
    f.licht = new T.Mesh(new T.SphereGeometry(.16, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(9, 5.6, 2.6), fog: false })); b.gruppe.add(f.licht); b.fertig();
    f.spiel.raum.gruppe.traverse(o => { const l = o.material?.uniforms?.licht?.value; if (l?.isVector3 && o.material.uniforms.bild) f.sonne = l; }); f.tag = f.sonne?.clone();
  },
  async ende(f) { f.sonne?.copy(f.tag); f.b?.weg(); },
  einstellungen: [
    // Okoye in ihrem Sessel, mit dem Rücken zu uns
    { ...E, dauer: 8.4, mm: 30, blende: .004, wackeln: .3, kam: [[0, [1.9, 1.75, 4.1], [-.1, 1.35, -1], { fokus: 3 }], [1, [1.25, 1.55, 2.2], [.0, 1.15, .6], { fokus: 1.6 }]], bild(f, t) { grund(f, { von: [2.4, 3.0, .4], nach: [0, 1, 1.2], k: 12 }); f.schwarz = rampe(t, 0, 1.6); } },
    // Eine Tonspur, wie sie noch keine war
    { ...E, dauer: 13.2, mm: 34, blende: .008, wackeln: .3, kam: [[0, am(.25, 1.50, 1.35), am(-.10, 1.20, -.15), { fokus: 1.5 }], [1, am(-.40, 1.33, .62), am(-.50, 1.25, -.15), { fokus: .78 }]], bild(f) { grund(f, { von: am(1.2, 2.6, 1.8), nach: am(-.2, 1, 0), k: 6 }); } },
    // Der Handschuh hält über dem Hörer inne
    { ...E, dauer: 6.6, mm: 28, blende: .007, wackeln: .5, kam: [[0, am(-.55, 1.62, .92), am(-.90, 1.12, .12), { fokus: .9 }], [.45, am(-.50, 1.60, .88), am(-.84, 1.13, .10), { fokus: .85 }], [1, am(-.10, 1.52, .86), am(.30, 1.26, -.15), { fokus: 1.0 }]],
      bild(f, t) { grund(f, { von: am(.8, 2.6, 1.6), nach: am(-.7, 1, .1), k: 8 }); const zu = rampe(t, .1, 1.7), weg = rampe(t, 2.6, 4.2), zit = .004 * Math.sin(t * 27) * +(t > 1.8); f.jona.greife(1, v.set(-.25, 1.0 + .13 * zu - .20 * weg + zit, .18 + .20 * zu - .20 * weg), { dreh: [-1.35, Math.PI, 0], ellbogen: [-.7, -1, 0] }); f.jona.greife(0, v.set(.32, .72, .10)); if (t > 1.8 && t < 1.98) f.stoss = .25; } },
    // Auf allen Schirmen steht dasselbe
    { ...E, dauer: 6.2, mm: 24, blende: .002, wackeln: .3, kam: [[0, [.2, 1.72, 1.9], [.1, 1.75, -5], { fokus: 7 }], [1, [.5, 1.62, .1], [.4, 1.55, -6], { fokus: 7 }]], bild(f) { grund(f, { von: [0, 3.2, 1], nach: [0, 1, -5], k: 4 }); } },
    // Auf der Nachtseite von Nyx IV brennt ein einziges Licht
    { ...E, dauer: 10.6, mm: 36, wackeln: .2, kam: [[0, [1.0, 1.85, -3.4], [1.3, 2.05, -8], { mm: 28 }], [1, [1.5, 2.2, -5.8], [2.15, 1.50, -10], { mm: 44 }]], bild(f, t) { grund(f, { k: 2 }); f.licht.position.set(...LICHT); f.licht.scale.setScalar(.9 + .16 * Math.sin(t * 3.1) * Math.sin(t * 7.7)); f.schwarz = 1 - rampe(t, 8.8, 10.4); } },
  ],
  toene: [
    [.05, k => { k.strom(140, 'lowpass', 44, { laut: .22, ein: 2, weg: 3, bis: 110 }); k.flaeche([55, 58.3, 82.4], 24, { laut: .13, ein: 6, weg: 4, hell: [120, 260, 180] }); }], [8.2, k => { k.klick(.3); k.stoss(1800, 'bandpass', .22, .3, .3, { q: 2 }); k.strom(2400, 'bandpass', 14.6, { laut: .035, ein: .3, weg: .2, q: .8 }); }], [15.2, k => k.stoss(2600, 'bandpass', .1, .5, .2, { q: 3 })],
    [21.7, k => k.stoss(500, 'lowpass', .10, .1, .2)], [SCHRIFT, k => { k.schlag(1.1, 40); k.stoss(3200, 'highpass', .22, .2, .2); k.cluster(740, 5, { laut: .06, spann: 6 }); }], [24.6, k => k.herz(.45)], [25.6, k => k.herz(.45)], [27, k => k.herz(.4)], [28.2, k => k.schlag(.7, 36)], [34, k => k.flaeche([73.4, 110, 146.8, 220], 10.6, { laut: .16, ein: 3, weg: 5, hell: [200, 900, 300] })], [37.4, k => k.flaeche([587.3], 5, { laut: .035, ein: 1.5, weg: 3, hell: [900, 1600, 700], art: 'triangle' })],
  ],
};
/** In dieser Einstellung steht die Sonne tief hinter dem Planeten, sonst wäre keine Nachtseite zu sehen */
const NACHT = new T.Vector3(-.86, .30, -.30).normalize();
/** Falks Lager auf der Nachtseite, knapp vor der Planetenkugel (Mitte -14, -44, -96, Radius 60) */
const LICHT = (() => { const d = new T.Vector3(.40, .62, .66).normalize(); return [-14 + d.x * 60.2, -44 + d.y * 60.2, -96 + d.z * 60.2]; })();
