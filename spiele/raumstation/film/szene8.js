// s08_edda: Hinter der beschlagenen Scheibe des Leitstands steht Edda. Sie spricht kein Wort, sie schreibt. 62 Sekunden, Beginn von Kapitel 7.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { Figur } from './leute.js';
import { karte, schreibscheibe } from './requisiten.js';
import { buehne } from './ort.js';

// Bühne: Ursprung am Boden unter der Scheibe, +z zeigt in die Halle, Edda steht bei z = -.32
const v = new T.Vector3(), E = { ort: 'raum', buehne: true }, B = 2.4, HOCH = 1.86, MITTE = 1.88, TIEF = -.32, ZITTERN = .0016;
const SAETZE = [['SPRICH NICHT.', 'SIE LERNEN.'], ['KAJA WAR', 'MEINE', 'FREUNDIN.'], ['WIR LASSEN', 'DIE STATION', 'FALLEN.'], ['    HILF MIR.']];
const VON = [18.6, 29.6, 39.4, 55.4], BIS = [26.0, 36.0, 46.2, 58.2], WISCH = [27.4, 37.6];      // Schreiben und Wegwischen in Sekunden
const kopf = (f, neig = 0, dreh = 0, schraeg = 0) => { const g = f.t; f.edda.kopf.rotation.set(neig + .012 * Math.sin(g * 1.3), dreh + .02 * Math.sin(g * .6), schraeg, 'YXZ'); };
/** Rechte Hand mit gestrecktem Zeigefinger: Fingerspitze an den Bühnenpunkt */
function finger(f, x, y, z, neigung = -2) { const e = f.edda, l = .165; e.greife(1, v.set(x - .033 - e.gruppe.position.x, y + Math.cos(neigung) * l, z + Math.sin(neigung) * l - e.gruppe.position.z), { dreh: [neigung, 3.14, 0], ellbogen: [-.8, -1, -.1] }); }
/** Notlicht von hinten über die Schulter: Edda bleibt Umriss. vorn > 0 gibt der Karte Licht aus der Halle. */
function licht(f, vorn = 0) { const g = f.t, puls = .62 + .38 * Math.sin(g * 2.1), x = f.edda.gruppe.position.x; allgemein.strom.value = .34; f.scheibe.u.licht.value.setRGB(.105, .036, .024).multiplyScalar(.45 + .6 * puls); f.scheibe.u.zeit.value = g; f.dunkel.material.uniforms.puls.value = puls; f.dunkel.material.uniforms.mitte.value = x; if (vorn) f.scheinwerfer(f.b.a(-.5, 1.9, 2.2), f.b.a(.08, 1.32, -.1), [1, .72, .5], 5 * vorn, .3); else f.scheinwerfer(f.b.a(x - .85, 2.55, -1.15), f.b.a(x, 1.45, TIEF), [1, .30, .13], 9 * puls + 4, .8); }
/** Dunst im Leitstand hinter ihr: nimmt den Schirmen die Schärfe und hebt den Umriss ab */
function dunkel() { const m = new T.Mesh(new T.PlaneGeometry(7.4, 2.9), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { puls: { value: 1 }, mitte: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float puls, mitte; varying vec2 vP; void main(){ vec2 d = (vP - vec2(mitte, .05)) / vec2(1.5, 1.05); float h = exp(-dot(d, d)); gl_FragColor = vec4(vec3(.115, .028, .013) * h * h * (.4 + .7 * puls) + vec3(.004, .005, .006), .90 * smoothstep(-1.45, -.75, vP.y)); }' })); m.renderOrder = 1; return m; }
/** Satz n schreiben: Finger, Körper und Blick folgen der Spitze */
function schreibt(f, n) {
  const g = f.t, e = f.edda, k = Math.max(0, Math.min(1, (g - VON[n]) / (BIS[n] - VON[n]))), [u, w] = f.scheibe.satz(n, k), x = (u - .5) * B, y = MITTE + (w - .5) * HOCH, auf = rampe(g, VON[n] - .7, VON[n]), ab = rampe(g, BIS[n] + .15, BIS[n] + 1), da = auf * (1 - ab), zit = Math.sin(g * 27) * ZITTERN * (1 + n * .6);
  const ziel = Math.max(-.45, Math.min(.62, x + .32)); f.ex = f.ex === undefined || Math.abs(f.ex - ziel) > .9 ? ziel : f.ex + (ziel - f.ex) * .12; e.gruppe.position.x = f.ex; finger(f, x * da + (f.ex - .20) * (1 - da) + zit, y * da + 1.05 * (1 - da) + zit * .7, -.024 - .10 * (1 - da)); kopf(f, (1.60 - y) * .5 * da + .04, (x - f.ex) * .55 * da);
}
function wischt(f, n) {      // mit der flachen linken Hand quer über das Glas
  const g = f.t, e = f.edda, k = rampe(g, WISCH[n], WISCH[n] + 1.5), x = -1.1 + 2.1 * k, y = 1.62 + .16 * Math.sin(g * 9); f.scheibe.u.wisch.value = 1.15 * k; f.ex = Math.max(-.7, Math.min(.5, x - .28)); e.gruppe.position.x = f.ex; e.zeige(1, true); e.greife(0, v.set(x - f.ex, y - .12, .262), { dreh: [2.9, 0, -.3 * Math.cos(g * 9)] }); kopf(f, .05, .3);
}
const ruhe = (f, seite) => f.edda.greife(seite, v.set(seite ? -.22 : .22, .93, .04));

export const s08 = {
  id: 's08_edda', zeilen: [],
  async vorbereiten(f) {
    const s = f.spiel, r = s.raum, g = r.punkte.glas || [6.62, 1.86, 0], b = f.b = buehne(f, [g[0], 0, g[2]], -Math.PI / 2); f.edda = new Figur('edda', 'steht', b.stoff); f.edda.zeige(1); b.dazu(f.edda.gruppe, .1, 0, TIEF); f.dunkel = b.dazu(dunkel(), 0, 1.75, -1.05); f.karte = b.dazu(karte(), 0, 1.3, -.1); b.fertig();
    f.scheibe = schreibscheibe(B, HOCH, SAETZE, { dick: 4.6, lage: { links: .10, oben: .40, hoehe: .084, abstand: .125 } }); b.dazu(f.scheibe.scheibe, 0, MITTE, 0);
    f.schrift = r.gruppe.children.filter(o => o.isMesh && o.material.map && o.material.map === r.tafeln?.kleber && o.material.transparent); f.schrift.forEach(o => { o.visible = false; });      // die fertige Schrift des Raums ruht, solange Edda schreibt
    f.last = r.last; if (f.last !== undefined) r.last = .8;
  },
  async ende(f) { f.schrift?.forEach(o => { o.visible = true; }); if (f.last !== undefined) f.spiel.raum.last = f.last; f.b?.weg(); },
  einstellungen: [
    // Hinter der Scheibe steht jemand und rührt sich nicht
    { ...E, dauer: 10.4, mm: 30, blende: .004, wackeln: .35, kam: [[0, [-2.4, 1.55, 4.6], [.1, 1.75, 0], { fokus: 5.2 }], [1, [-.7, 1.60, 2.9], [.1, 1.66, 0], { fokus: 3.1 }]], bild(f, t) { grund(f, .95); f.schwarz = rampe(t, .3, 2); } },
    // Der Finger an den Lippen
    { ...E, dauer: 7.4, mm: 48, blende: .012, wackeln: .3, kam: [[0, [-.25, 1.58, 1.75], [.1, 1.52, -.2], { fokus: 1.98 }], [1, [-.12, 1.58, 1.45], [.1, 1.54, -.2], { fokus: 1.66 }]], bild(f, t) { grund(f, .62); const k = rampe(t, 1.8, 3.4); f.edda.greife(1, v.set(-.03 - .16 * (1 - k), .95 + .44 * k, .07 + .085 * k), { dreh: [3.05 * k, 0, 0], ellbogen: [-1, -.5, -.1] }); } },
    // Sie schreibt
    { ...E, dauer: 9.4, breit: true, mm: 36, blende: .012, wackeln: .35, kam: [[0, [-.75, 1.62, 1.75], [-.25, 1.58, 0], { fokus: 1.83 }], [1, [-.10, 1.60, 2.05], [-.02, 1.55, 0], { fokus: 2.05 }]], bild(f) { grund(f, .62); schreibt(f, 0); } },
    // Sie wischt es weg und schreibt weiter
    { ...E, dauer: 10.2, breit: true, mm: 36, blende: .012, wackeln: .4, kam: [[0, [.30, 1.60, 1.90], [.0, 1.56, 0], { fokus: 1.93 }], [1, [-.35, 1.57, 1.95], [-.16, 1.52, 0], { fokus: 1.96 }]], bild(f) { const w = f.t < WISCH[0] + 1.6; grund(f, w ? .62 : .40); if (w) { f.scheibe.satz(0, 1); wischt(f, 0); } else schreibt(f, 1); } },
    // Ihre Hände zittern
    { ...E, dauer: 10.2, breit: true, mm: 40, blende: .012, wackeln: .4, kam: [[0, [-.5, 1.62, 1.75], [-.10, 1.58, 0], { fokus: 1.8 }], [.24, [-1.05, 1.72, .85], [-.72, 1.72, 0], { fokus: .92 }], [.5, [-.65, 1.60, 1.05], [-.38, 1.60, 0], { fokus: 1.08 }], [1, [-.12, 1.55, 2.35], [-.10, 1.50, 0], { fokus: 2.35 }]], bild(f) { const w = f.t < WISCH[1] + 1.3; grund(f, w ? .40 : .30); if (w) { f.scheibe.satz(1, 1); wischt(f, 1); } else schreibt(f, 2); } },
    // Die Karte: Nyx IV. Dann der Boden. Dann nach unten.
    { ...E, dauer: 7.4, breit: true, mm: 46, blende: .009, wackeln: .35, kam: [[0, [-.02, 1.52, 1.35], [.08, 1.42, -.1], { fokus: 1.36 }], [.5, [.0, 1.46, 1.12], [.06, 1.38, -.1], { fokus: 1.14 }], [1, [-.12, 1.48, 1.50], [.06, 1.36, -.1], { fokus: 1.5 }]], bild(f, t) {
      grund(f, .30, 1); f.scheibe.satz(2, 0); const e = f.edda, k = f.karte, da = rampe(t, -.3, .7); e.gruppe.position.x = f.ex = .06; k.visible = true; k.position.set(.10, 1.05 + .30 * da, -.085); k.rotation.set(-.06, -.05 + .02 * Math.sin(f.t * 2), .03 + Math.sin(f.t * 21) * .002); e.greife(0, v.set(.27, 1.05 + .30 * da - .19, .19), { dreh: [0, 0, 3.0] });
      const p = rampe(t, 1.4, 2.4), q = rampe(t, 3.9, 4.8), tipp = .012 * Math.max(0, Math.sin((t - 2.4) * 7)) * +(t > 2.4 && t < 3.7), stoss = .05 * Math.max(0, Math.sin((t - 4.8) * 5.5)) * +(t > 4.8); if (q < .01) finger(f, -.18 + .18 * p, 1.1 + .16 * p, -.065 + tipp, -2.2); else e.greife(1, v.set(-.21 - .05 * q, 1.12 + .10 * q - stoss, .15 + .03 * q), { dreh: [-.5 * (1 - q), 3.14, 0], ellbogen: [-1, .1, -.2] }); kopf(f, .32 * p * (1 - q) + .12 * q, -.05); } },
    // Hilf mir.
    { ...E, dauer: 7.4, breit: true, mm: 42, blende: .012, wackeln: .3, kam: [[0, [-.28, 1.62, 1.85], [-.02, 1.60, 0], { fokus: 1.88 }], [1, [-.05, 1.60, 1.75], [-.0, 1.60, 0], { fokus: 1.76 }]], bild(f, t) { grund(f, .42); schreibt(f, 3); const k = rampe(t, 3.8, 5); if (k > 0) f.edda.greife(0, v.set(.20 + .08 * k, .93 + .48 * k, .05 + .25 * k), { dreh: [2.95 * k, 0, 0] }); f.schwarz = 1 - rampe(t, 6.3, 7.3); } },
  ],
  toene: [
    [.05, k => { k.flaeche([41.2, 61.7, 82.4], 34, { laut: .20, ein: 4, weg: 4, hell: [140, 300, 220] }); k.strom(170, 'lowpass', 62, { laut: .12, ein: 2, weg: 2 }); }], ...Array.from({ length: 9 }, (_, i) => [1.4 + i * 3, k => { k.piep(392, .035, .5); }]), [3.2, k => k.metall(.12, 73, 4)], [6.8, k => k.cluster(466, 5, { laut: .035, spann: 5 })],
    ...[8, 9.4, 10.8, 12.1, 13.3, 14.5].map(t => [t, k => k.herz(.4)]), [13.4, k => k.atem(true, .05)], [14.4, k => { k.schlag(.6, 40); }],
    ...VON.slice(0, 4).flatMap((a, n) => Array.from({ length: Math.round((BIS[n] - a) / .42) }, (_, i) => [a + i * .42 + .05 * (i % 3), k => { k.stoss(2300 + (i * 577) % 1300, 'bandpass', .045, .20 + .06 * (i % 3), .2, { q: 7, bis: 1900 + (i * 331) % 1500, seite: -.3 + (i % 7) * .1 }); k.stoss(700, 'lowpass', .05, .10, .1); }])),
    ...WISCH.flatMap(a => [0, .35, .7, 1.05].map((d, i) => [a + d, k => k.stoss(1500 + i * 300, 'bandpass', .12, .30, .4, { q: 2.4, bis: 900 + i * 200, seite: -.5 + i * .33 })])),
    [32, k => k.flaeche([146.8, 220, 261.6, 329.6], 30, { laut: .085, ein: 6, weg: 6, hell: [300, 1000, 700], art: 'triangle' })], [36.4, k => k.atem(false, .06)], [46.4, k => k.schlag(.7, 38)],
    [47.6, k => { k.stoss(3200, 'bandpass', .10, .25, .2, { q: .8 }); k.stoss(2600, 'bandpass', .08, .2, .2, { q: .8 }); }], [50.1, k => k.stoss(420, 'lowpass', .18, .06, .1)], [51, k => k.stoss(420, 'lowpass', .18, .06, .1)], [52.8, k => k.schlag(1, 34)], [53.9, k => k.schlag(1.1, 31)], [58.8, k => { k.stoss(300, 'lowpass', .22, .12, .1); k.schlag(.8, 42); }], [59.6, k => k.herz(.5)], [60.5, k => k.metall(.10, 65, 3)],
  ],
};
function grund(f, dicht, vorn) { f.scheibe.u.dicht.value = dicht; f.scheibe.u.wisch.value = 0; f.karte.visible = false; if (f.t < VON[0] - .8) f.scheibe.satz(0, 0); f.edda.gruppe.position.x = f.ex ?? .1; ruhe(f, 0); ruhe(f, 1); f.edda.zeige(1); kopf(f); licht(f, vorn); }
