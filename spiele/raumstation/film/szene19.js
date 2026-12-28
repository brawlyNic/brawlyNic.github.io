// s19_kern: Kajas Rekorder läuft am Kern, und alles, was dort unten lebt, hört zu. 75 Sekunden, Ende von Kapitel 18.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { natur } from '../natur.js';
import { allgemein } from '../material.js';
import { Bau } from './bau.js';
import { Figur } from './leute.js';
import { rekorder } from './requisiten.js';
import { buehne } from './ort.js';

// Bühne: Rekorder auf dem Geflecht, das Herz des Kerns hängt bei -z
const E = { ort: 'raum', buehne: true }, v = new T.Vector3(), GLUT = 58.4;
const GAESTE = [['kriecher', -3.6, 7.6, -1.15, 1.9, 27.4], ['kriecher', 4.4, 7.0, 1.35, 2.15, 28.4], ['kriecher', -5.6, 5.0, -2.35, 1.35, 29.6], ['jaeger', 3.6, 9.4, 2.35, 3.0, 28.8], ['jaeger', -4.4, 9.8, -2.0, 3.4, 30.2]];
/** Zündleitung mit zwei Steckern, eine in jeder Hand */
function stecker(stoff, farbe) { const b = new Bau(); b.stil({ f: farbe, tafel: 0, rau: .5 }); b.bei(0, 0, 0, 1.571, 0, 0, q => { q.dreh([[.017, -.045], [.020, -.03], [.020, .02], [.013, .035]], 24); q.stil({ f: '#b98a3a', tafel: 0, rau: .25, met: .95 }); q.dreh([[.0075, .03], [.0075, .058], [.002, .062]], 16); }); b.stil({ f: '#1c1f20', tafel: 0, rau: .85 }); b.leitung(Array.from({ length: 11 }, (_, i) => [.02 * Math.sin(i * .5), -.012 * i * i * .12, -.045 - i * .03]), .0065, 8); return b.netz(stoff); }
function grund(f, puls = 1) {
  const t = f.t, h = t * .62 % 1, schlag = Math.exp(-(((h - .12) / .06) ** 2)) + .7 * Math.exp(-(((h - .34) / .07) ** 2)), an = rampe(t, 13.6, 25); natur.puls.value = (.5 + .8 * schlag * (1 - .6 * an) + 1.5 * an) * puls; allgemein.flackern.value = .55 + .4 * schlag + .35 * an; f.rek.bild(f.zeile?.startsWith('s19') && f.zeile !== 's19_3' ? f.pegel : .03, t);
  const hebt = 1 - rampe(t, 2.4, 4.6), geht = rampe(t, 5.2, 6.8), j = f.jona, r = f.rek.gruppe, da = t < 7 || (t > 44 && t < 57); r.position.set(.10 * hebt, .34 * hebt, .36 * hebt); r.rotation.set(-.25 * hebt, .25, 0); j.gruppe.visible = da; f.a.visible = f.c.visible = t > 44 && t < 57.6;
  const kniet = t < 7, jy = j.gruppe.position.y = kniet ? -1.05 : -.62, jz = j.gruppe.position.z = kniet ? .55 : .92;
  if (t < 7) { const los = .30 * geht; j.greife(1, v.set(.10 - r.position.x, r.position.y - jy + .085 + los * .5, jz - r.position.z - .085 - los), { dreh: [-1.35, Math.PI, 0], ellbogen: [-.7, -1, 0] }); } j.greife(0, v.set(.3, .7, .1));
  if (t > 44) { const z = rampe(t, 50.6, 53.4), ab = .15 * (1 - z) + .012, zit = .0015 * Math.sin(t * 25) * z, y = .50; f.a.position.set(-ab - .058, y + zit, .42); f.a.rotation.set(0, Math.PI / 2, 0); f.c.position.set(ab + .03, y - zit, .42); f.c.rotation.set(0, -Math.PI / 2, 0); j.greife(0, v.set(.10 + ab + .083, y - jy - .040, .92 - .42 - .085), { dreh: [-1.35, 0, 0], ellbogen: [.9, -1, 0] }); j.greife(1, v.set(.10 - ab - .055, y - jy - .040, .92 - .42 - .085), { dreh: [-1.35, 0, 0], ellbogen: [-.9, -1, 0] }); }
}
function gaeste(f) { const t = f.t, zu = rampe(t, GLUT + 1.4, GLUT + 6); f.gaeste.forEach((w, i) => { const [art, x0, z0, x1, z1, ab] = GAESTE[i]; if (!w.netz) return; if (!f.gestellt?.[i] && t > ab - .4) { (f.gestellt ||= [])[i] = true; const p = f.b.a(x0, 0, z0), q = f.b.a(x1, 0, z1); if (t > ab + 8) { w.setze(q[0], null, q[2], Math.atan2(f.o[0] - q[0], f.o[2] - q[2])); } else { w.setze(p[0], null, p[2], Math.atan2(q[0] - p[0], q[2] - p[2])); w.gehe(q[0], q[2], art === 'jaeger' ? 1.0 : 1.1); } } w.schau(v.set(f.o[0], f.o[1] + .05, f.o[2]).clone()); w.kiefer = f.zeile === 's19_3' ? .1 + f.pegel * .7 : 0; w.kipp = (art === 'jaeger' ? .34 : .10) * rampe(t, ab + 7, ab + 9) + .22 * zu; }); }
export const s19 = {
  id: 's19_kern', zeilen: [[8.4, 's19_1'], [15.0, 's19_2'], [37.6, 's19_3'], [53.6, 's19_4']],
  async vorbereiten(f) {
    const p = f.spiel.raum.punkte.rekorder; f.o = [p[0], p[1] + .02, p[2]]; f.raumrek = f.spiel.raum.beweglich.rekorder; const b = f.b = buehne(f, f.o, 0, { hoehe: .6 }); f.rek = rekorder(b.stoff); b.dazu(f.rek.gruppe); const j = f.jona = new Figur('jona', 'steht', b.stoff, new T.Group()); j.gruppe.children[0].visible = false; b.dazu(j.gruppe, .10, -.62, .92, Math.PI); f.a = b.dazu(stecker(b.stoff, '#c8551c')); f.c = b.dazu(stecker(b.stoff, '#2b3032')); b.fertig();
    f.gaeste = []; for (const [art] of GAESTE) f.gaeste.push(await f.spiel.aliens?.darsteller?.(art).catch?.(() => ({})) || {});
  },
  async ende(f) { f.gaeste?.forEach(w => w.weg?.()); f.spiel.raum.stelleRekorder?.(1); f.b?.weg(); },
  einstellungen: [
    // Jona stellt den Rekorder auf das schwarze Geflecht
    { ...E, dauer: 13.4, mm: 36, blende: .010, wackeln: .3, kam: [[0, [-.62, .62, .62], [.08, .36, .34], { fokus: .80 }], [.36, [-.50, .42, .56], [.02, .06, .05], { fokus: .80 }], [.55, [-.34, .36, .54], [.0, .03, .02], { fokus: .70 }], [1, [-.16, .30, .44], [.0, .02, -.01], { fokus: .53 }]], bild(f, t) { grund(f); f.scheinwerfer(f.b.a(-1.1, 1.7, 1.3), f.b.a(0, .1, .1), [.72, .86, 1], 16, .5); f.schwarz = rampe(t, 0, 1.6); } },
    // Die Lichter wenden sich ihm zu, bis in die Ferne
    { ...E, dauer: 13.8, mm: 24, blende: .003, wackeln: .25, kam: [[0, [.30, .42, -.70], [.0, .15, 2.2], { fokus: .9 }], [.4, [.45, .85, -1.0], [-.1, .4, 5], { fokus: 3 }], [1, [.8, 1.9, -1.6], [-.4, .7, 9], { fokus: 8 }]], bild(f) { grund(f); f.scheinwerfer(f.b.a(.4, 3.2, -1.6), f.b.a(0, 0, .8), [1, .40, .16], 7 * rampe(f.t, 14, 24), .9); } },
    // Kriecher und Jäger kommen aus dem Dunkel. Sie setzen sich und hören zu.
    { ...E, dauer: 17, mm: 28, blende: .004, wackeln: .35, kam: [[0, [1.2, 1.5, -2.3], [-.4, .5, 4.5], { fokus: 6 }], [.55, [.9, 1.3, -2.1], [.0, .30, 2.2], { fokus: 4 }], [1, [.2, 1.0, -1.9], [.0, .25, 1.6], { fokus: 3.4 }]], bild(f, t) { grund(f); gaeste(f); f.scheinwerfer(f.b.a(-.8, 3.6, -.8), f.b.a(0, .3, 2.4), [1, .46, .20], 26 * rampe(t, 0, 5), .8); } },
    // Jonas Hände schließen die Zündleitung
    { ...E, dauer: 12.4, mm: 36, blende: .010, wackeln: .5, kam: [[0, [.02, .98, .92], [.0, .42, .30], { fokus: .72 }], [1, [.02, .88, .82], [.0, .46, .36], { fokus: .56 }]], bild(f, t) { grund(f); gaeste(f); f.scheinwerfer(f.b.a(-.7, 1.9, 1.0), f.b.a(0, .4, .4), [.80, .88, 1], 9, .5); f.stoss = 1.2 * rampe(t, 9.2, 9.3) * Math.exp(-Math.max(0, t - 9.3) * 1.4); } },
    // Weißes Licht. Alles beugt sich zum Rekorder hin, als wollte es ihn auffangen.
    { ...E, dauer: 18.4, mm: 28, blende: .003, wackeln: .4, kam: [[0, [-1.0, 1.05, -2.1], [.1, .28, 1.4], { fokus: 3.2 }], [1, [-.6, .8, -1.6], [.0, .25, 1.2], { fokus: 2.4 }]],
      bild(f, t) { grund(f, 1 + 3 * rampe(t, 2, 8)); gaeste(f); const k = rampe(t, 1.6, 9.4); f.scheinwerfer(f.b.a(.3, 3.6, -2.4), f.b.a(0, 0, 1.4), [1, .80 + .1 * k, .55 + .35 * k], 14 + 260 * k * k, 1.0); f.spiel.post.ende.uniforms.belichtung.value *= 1 + 16 * k ** 4; f.stoss = .7 * k; f.schwarz = 1 - rampe(t, 11.8, 16.4); } },
  ],
  toene: [
    [.05, k => { k.strom(120, 'lowpass', 74, { laut: .3, ein: 3, weg: 2, bis: 150 }); k.flaeche([32.7, 49, 65.4], 40, { laut: .22, ein: 6, weg: 8, hell: [110, 220, 420, 300] }); }], ...Array.from({ length: 26 }, (_, i) => [1 + i * 1.613, k => k.schlag(.34, 36)]), [4.6, k => { k.klick(.18); k.stoss(300, 'lowpass', .24, .12, .2); }], [7.4, k => { k.klick(.28); k.strom(3600, 'highpass', 48, { laut: .025, ein: .2, weg: .3 }); }],
    [14, k => k.flaeche([220, 277.2, 329.6, 440], 32, { laut: .09, ein: 9, weg: 10, hell: [300, 1400, 1900, 600], art: 'triangle' })], ...Array.from({ length: 13 }, (_, i) => [14.4 + i * .8, k => k.stoss(900 + i * 130, 'bandpass', .05, .3, .7, { q: 6, seite: (i % 5 - 2) * .35 })]), [28.4, k => k.reissen(.05, 3, 90)], [31.2, k => { for (let i = 0; i < 9; i++) setTimeout(() => k.klick(.08, -.5 + i * .12), i * 160); }], [36.8, k => k.cluster(294, 7, { laut: .05, spann: 7, ziel: 0 })],
    [44.4, k => k.herz(.45)], [46, k => k.herz(.45)], [47.6, k => k.herz(.45)], [49.2, k => k.herz(.5)], [50.4, k => k.atem(true, .09)], [53.4, k => { k.klick(.4); k.metall(.12, 520, 1); }], [56, k => { k.schlag(1.6, 30); k.strom(300, 'lowpass', 16, { laut: 1.1, ein: 1.4, weg: 7, bis: 900 }); }], [57, k => k.flaeche([73.4, 110, 146.8, 220, 293.7, 370], 17.6, { laut: .32, ein: 6, weg: 8, hell: [300, 2600, 3200, 200] })], [58, k => k.cluster(587, 10, { laut: .10, spann: 8, ziel: 2 })],
  ],
};
