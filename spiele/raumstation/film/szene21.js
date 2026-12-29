// s21_ende: Die Fähre hebt ab und erreicht die Halden. Einundvierzig Stimmen bitten um Hilfe, und eine sagt etwas Neues. 130 Sekunden, das Ende des Spiels.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { FDUESEN, HUB, faehre } from './faehre.js';
import { Figur, raumstoff } from './leute.js';
import { foto, tafel } from './requisiten.js';
import { HALDEN_TOR, halden, helm, kapselInnen, kern } from './kapsel.js';

const v = new T.Vector3(), u = new T.Vector3(), I = [0, 2400, 0], P = (x, y, z) => [I[0] + x, I[1] + y, I[2] + z], L = { ort: 'draussen', nah: .4 }, K = { ort: 'draussen', nah: .04 }, H = [0, 900, 0];
const EX = .40, SPRICHT = 74.6, AUF = 95;            // Edda sitzt bei x = -.40, Jona bei +.40 (von vorn gesehen vertauscht)
function aussen(f) { const w = f.aussen; for (const k of ['station', 'lumen', 'truemmer']) w[k].visible = false; w.cockpit.gruppe.visible = w.tor.gruppe.visible = false; f.innen.visible = false; f.kapsel.visible = f.halden.gruppe.visible = true; return w; }
function duese(f, k, hub = 0) { const w = f.aussen, M = f.kapsel.matrixWorld; if (k > 0) for (const [x, y, z] of FDUESEN) { v.set(x, y, z + .1).applyMatrix4(M); u.set(x, y, z + 7 + Math.sin(f.t * 37 + x) * .7).applyMatrix4(M); w.streifen.an(v, u, .72, .14, 3.4 * k, 4.4 * k, 6.4 * k); w.lichter.an(v, 5 * k, 7 * k, 10 * k, 1.8); } if (hub > 0) for (const [x, y, z] of HUB) { v.set(x, y - .1, z).applyMatrix4(M); u.set(x, y - 2.6, z).applyMatrix4(M); w.streifen.an(v, u, .30, .1, 2.6 * hub, 3.4 * hub, 5 * hub); } }
// Start aus der Halle: das vorberechnete Schiff schwebt aus dem Tor, hebt die Nase und zieht über die Kamera weg
function start(f, t) {
  const r = f.spiel.raum, s = r.beweglich?.faehre; if (!s) return; r.hallentor?.(1, true); const vor = 15 * rampe(t, .4, 4.6) + 34 * Math.max(0, (t - 3.6) / 3.9) ** 2, hoch = .7 * rampe(t, .1, 1.6) + 17 * Math.max(0, (t - 4.2) / 3.3) ** 2, nick = -.24 * rampe(t, 4, 6.4), [x0, y0, z0] = r.punkte.schiffsort;
  s.position.set(0, hoch, vor); s.userData.dreh.rotation.set(-nick, 0, .025 * Math.sin(t * 1.9)); s.updateMatrixWorld(true);
  if (!f.glut) { f.glut = new T.Group(); const m = new T.MeshBasicMaterial({ color: new T.Color(5, 8, 13) }), g = new T.CircleGeometry(.62, 32), k = new T.CircleGeometry(.32, 24); for (const [x, y, z] of FDUESEN) { const d = new T.Mesh(g, m); d.position.set(-x, y, -z - .02); d.rotation.y = Math.PI; f.glut.add(d); } for (const [x, y, z] of HUB) { const d = new T.Mesh(k, m); d.position.set(-x, y - .14, -z); d.rotation.x = Math.PI / 2; f.glut.add(d); } f.schub = new T.PointLight(0x9cc8ff, 0, 26, 1.6); f.schub.position.set(0, .7, -1); f.glut.add(f.schub); r.gruppe.add(f.glut); }
  f.glut.position.set(x0, y0 + hoch, z0 + vor); f.glut.rotation.x = nick; f.schub.intensity = 60 * (.8 + .2 * Math.sin(t * 47)); f.glut.visible = true;
}
function startEnde(f) { const s = f.spiel.raum?.beweglich?.faehre; if (s) { s.position.set(0, 0, 0); s.userData.dreh.rotation.set(0, 0, 0); } if (f.glut) { f.glut.removeFromParent(); f.glut = null; } }
// Alles im Innenraum folgt aus der Filmzeit
function innen(f, { stimmen = 41 } = {}) {
  const w = aussen(f), t = f.t, e = f.edda, j = f.jona; f.kapsel.visible = f.halden.gruppe.visible = false; w.all.gruppe.visible = false; f.innen.visible = true;
  const offen = rampe(t, AUF, AUF + 3.4), spricht = t > SPRICHT && t < SPRICHT + 8, wer = f.zeile || ''; f.raum.tuer.position.set(.98 * rampe(t, AUF + .9, AUF + 3.2), 1.12, 1.32 + .10 * rampe(t, AUF, AUF + .9)); f.raum.tuer.rotation.z = 1.6 * rampe(t, AUF - 1.6, AUF); f.raum.licht.value = rampe(t, AUF, AUF + 2.4);
  f.warm.intensity = 34 * offen; f.kalt.intensity = 3.1 - 1.2 * offen; f.rot.intensity = .9 * (stimmen / 41); f.fuell.intensity = .34 + .5 * offen; f.raum.bild(stimmen, t, spricht ? .25 + f.pegel : 0);
  f.lotse.leuchte.value = .15 + (wer === 's21_3' ? .35 + f.pegel * 1.6 : .08 * Math.sin(t * 1.5));
  f.jona.kopf.userData.spiegel.value.setRGB(.30 + 2.6 * offen, .42 + 1.9 * offen, .50 + 1.1 * offen); f.jona.kopf.userData.tor.value = offen; f.nah.intensity = .55;
  // Edda: blinzeln, atmen, die Tafel weglegen, sprechen
  const lid = f.haut.userData.lid, mund = f.haut.userData.mund, bl = (t * 1.0 + .6 * Math.sin(t * .37)) % 3.7, weg = rampe(t, 65, 67.2), luft = rampe(t, 71.2, 73.4) * (1 - rampe(t, 73.8, 75.4)), schwer = rampe(t, 67.2, 68.4) * (1 - rampe(t, 69.6, 70.4));
  lid.value = Math.max(bl < .16 ? 1 - Math.abs(bl - .08) / .08 : 0, .85 * schwer, .16 + .25 * rampe(t, 60, 61) * (1 - rampe(t, 66, 67))); mund.value = Math.max(.28 * luft, spricht ? Math.min(1, .08 + f.pegel * 1.25) * (.65 + .35 * Math.sin(t * 17) ** 2) : 0);
  f.haut.userData.froh.value = .25 * rampe(t, 77, 81) + .75 * rampe(t, 99, 102.5); lid.value = Math.max(lid.value, .22 * rampe(t, 100, 103)); const auf = rampe(t, 69.8, 71.4), sieht = rampe(t, 60, 61.4) * (1 - rampe(t, 66.8, 68)), zuJona = rampe(t, 58, 59) * (1 - rampe(t, 59.6, 60.6)) + rampe(t, 101, 102.6); e.kopf.rotation.set(.10 + .42 * sieht + .20 * schwer - .10 * auf - .03 * luft + (spricht ? .025 * Math.sin(t * 2.3) + .015 * Math.sin(t * 5.1) : .01 * Math.sin(t * .8)), .75 * zuJona + .04 * Math.sin(t * .6), .02 * Math.sin(t * .9), 'YXZ'); e.gruppe.scale.y = 1 + .004 * Math.sin(t * 1.7) + .008 * luft; j.kopf.rotation.set(.06 + .01 * Math.sin(t), -.55 * rampe(t, 56, 57.2) * (1 - rampe(t, 84, 85.5)) - .45 * rampe(t, 102, 103.4) * (1 - rampe(t, 106, 107)), 0, 'YXZ');
  const b = f.brett.brett; b.position.set(-.02 - .22 * weg, .60 - .26 * weg, .40 + .06 * weg); b.rotation.set(-.95 - .55 * weg, 0, -.2 * weg); b.visible = t < 90; f.brett.hell.value = .55; if (weg < 1) { e.greife(0, v.set(.20 - .16 * weg, .56 + .02 * weg, .37 - .10 * weg), { dreh: [-1.4, 0, 0] }); e.greife(1, v.set(-.23 - .06 * weg, .56 - .16 * weg, .37 + .04 * weg), { dreh: [-1.4, 0, 0] }); } else { e.greife(0, v.set(.10, .60, .28), { dreh: [-1.35, 0, .3] }); e.greife(1, v.set(-.13, .60, .28), { dreh: [-1.35, 0, -.3] }); }
  // Jona hält das Foto, erst mit der Rückseite nach vorn
  const holt = rampe(t, 104, 105.6), dreht = rampe(t, 109, 110.6), fo = f.bild; j.greife(0, v.set(.20, .58, .34), { dreh: [-1.4, 0, .1] }); j.greife(1, v.set(-.13 + .02 * holt, .56 + .26 * holt, .32 + .02 * holt), { dreh: [-1.4 + .1 * holt, 0, -.3] }); fo.visible = holt > .02; fo.position.set(-.075, .60 + .335 * holt, .425 + .0 * holt); fo.rotation.set(-.28, Math.PI * (1 - dreht), .04 * Math.sin(t * .8), 'YXZ'); const hell = .35 + 1.25 * offen; fo.material.color.setRGB(.62 * hell, .52 * hell, .40 * hell); fo.userData.hinten.material.color.copy(fo.material.color);
}
export const s21 = {
  id: 's21_ende', zeilen: [[17.4, 's21_1'], [31.4, 's21_2'], [45.6, 's21_3'], [54.0, 's21_4'], [SPRICHT, 's21_5'], [88.4, 's21_6']],
  async vorbereiten(f) {
    const S = f.aussen.szene, st = f.stoff = raumstoff(), haut = f.haut = raumstoff(), g = f.innen = new T.Group(), hs = f.aussen.lumen.material; f.kapsel = faehre(hs, { beine: false }); f.halden = halden(hs); f.halden.gruppe.position.set(...H); S.add(f.kapsel, f.halden.gruppe);
    const r = f.raum = kapselInnen(st); g.add(r.gruppe); f.edda = new Figur('edda', 'sitzt', haut); f.edda.gruppe.position.set(-EX, 0, -.06); f.jona = new Figur('jona', 'sitzt', st, helm(st)); f.jona.gruppe.position.set(EX, 0, -.06); f.brett = tafel(st, ['ICH', '']); f.brett.hand.visible = false; f.brett.schreiber.bis(0); f.edda.gruppe.add(f.brett.brett); f.bild = foto(); f.jona.gruppe.add(f.bild); f.lotse = kern(st); f.lotse.gruppe.position.set(0, .60, .10); g.add(f.edda.gruppe, f.jona.gruppe, f.lotse.gruppe); const kiste = new T.Mesh(new T.BoxGeometry(.24, .60, .3), new T.MeshStandardMaterial({ color: '#30363a', roughness: .7, metalness: .4 })); kiste.position.set(0, .30, .10); g.add(kiste);
    f.fuell = new T.HemisphereLight(0x9fb8c8, 0x4a3a2c, .34); f.kalt = new T.PointLight(0xa8d4e8, 3, 0, 2); f.kalt.position.set(-.15, 1.62, .95); f.rot = new T.PointLight(0xff7a3a, 1, 0, 2); f.rot.position.set(0, .66, .98); f.rand = new T.PointLight(0x9cc8ff, 1.5, 0, 2); f.rand.position.set(.1, 1.62, -1.0); f.warm = new T.SpotLight(0xffc98c, 0, 0, .75, 1, 1.4); f.warm.position.set(.15, 1.45, 2.5); f.warm.target.position.set(0, .95, -.2); f.nah = new T.PointLight(0xffd9b8, .55, 0, 2); f.nah.position.set(-.05, 1.30, 1.0); g.add(f.nah, f.fuell, f.kalt, f.rot, f.rand, f.warm, f.warm.target); g.position.set(...I); S.add(g);
  },
  async ende(f) { startEnde(f); for (const o of [f.innen, f.kapsel, f.halden.gruppe]) { o.removeFromParent(); o.traverse(q => q.geometry?.dispose()); } },
  einstellungen: [
    // Die Fähre schwebt aus der Halle und zieht über uns hinweg
    { ort: 'raum', dauer: 7.4, mm: 24, blende: .003, wackeln: .5, kam: [[0, [-6.2, 1.3, 5.0], [-.2, 3.0, -9], { fokus: 14 }], [.55, [-6.0, 1.2, 5.4], [-.2, 3.5, -4], { fokus: 11 }], [1, [-5.8, 1.25, 5.6], [-.2, 14, 7], { fokus: 14 }]], bild(f, t) { start(f, t); f.stoss = .10 + .5 * rampe(t, 4.2, 6); f.schwarz = rampe(t, 0, 1.2); } },
    // Sie steigt aus dem Sturm, unter ihr wird Nyx IV weiß und still
    { ...L, dauer: 7.6, mm: 28, wackeln: .18, kam: [[0, [15, 922, 2232], [1, 903, 2199], { rolle: .05 }], [1, [6, 914, 2228], [7, 916, 2186], { rolle: -.03 }]],
      bild(f, t) { const w = aussen(f), s = f.kapsel; startEnde(f); f.halden.gruppe.visible = false; w.himmel(1033, -404, 5104, 40); w.ring.visible = false; s.position.set(2 + t * .75, 896 + t * 2.2, 2202 - t * 2.4); s.rotation.set(.62 - .02 * t, -.5, -.16 + .03 * t, 'YXZ'); s.updateMatrixWorld(); w.schatten(s.position, 11); duese(f, .75 + .25 * Math.sin(t * 29)); f.stoss = .22 * (1 - rampe(t, 3, 6)); } },
    // Die Halden: groß, hell, bewohnt. Ihre Schleuse bleibt zu.
    { ...L, dauer: 15, mm: 30, wackeln: .1, kam: [[0, [-150, 872, 78], [-52, 899, -14], { rolle: -.03 }], [1, [-128, 884, 30], [-30, 902, -24], {}]],
      bild(f, t) { const w = aussen(f), s = f.kapsel; w.himmel(3070, 52, 2438, 40); w.ring.visible = false; f.halden.gruppe.rotation.set(0, 0, 0); f.halden.gruppe.updateMatrixWorld(); f.halden.tor(0); s.position.set(H[0] + HALDEN_TOR[0] - 66 + t * 1.1, H[1] - 6 + t * .35, HALDEN_TOR[2] + 26 - t * 1.0); s.rotation.set(.04, -1.42, 0, 'YXZ'); s.updateMatrixWorld(); w.schatten(f.halden.gruppe.position, 135); w.lampe(0, [H[0] + HALDEN_TOR[0] - 8, H[1], HALDEN_TOR[2]], 60, 260, 200, 130); w.lichter.an(v.set(H[0], H[1] + 38.4, -70), 5 * +(t % 1.6 < .2), 1, .5, 5); } },
    // Eng nebeneinander: Edda, Lotses Kern, Jona
    { ...K, dauer: 15.2, mm: 24, blende: .004, wackeln: .3, kam: [[0, P(.12, 1.16, 1.08), P(0, .98, -.2), { fokus: 1.05 }], [1, P(.03, 1.13, .92), P(0, 1.00, -.2), { fokus: .9 }]], bild(f, t) { innen(f); f.stoss = .05; } },
    // Einundvierzig Tonspuren. Eine nach der anderen erlischt.
    { ...K, dauer: 13.2, mm: 34, blende: .006, wackeln: .35, kam: [[0, P(.30, .98, .22), P(.02, .60, 1.16), { fokus: 1.0 }], [1, P(.05, .82, .52), P(0, .58, 1.16), { fokus: .68 }]], bild(f, t) { innen(f, { stimmen: 41 * (1 - rampe(t, 2.2, 12.8)) }); } },
    // Edda sieht auf ihre Tafel. Sie legt sie weg. Sie holt Luft.
    { ...K, dauer: 13.2, mm: 38, blende: .008, wackeln: .3, kam: [[0, P(.04, 1.24, .90), P(-EX, 1.01, .14), { fokus: .82 }], [.6, P(-.04, 1.19, .74), P(-EX, 1.04, .10), { fokus: .78 }], [1, P(-.12, 1.17, .70), P(-EX, 1.13, .08), { fokus: .70 }]], bild(f) { innen(f, { stimmen: 0 }); } },
    // Die Kamera bleibt auf ihrem Gesicht
    { ...K, dauer: 16, mm: 50, blende: .008, wackeln: .3, kam: [[0, P(-.20, 1.155, .80), P(-EX, 1.128, .08), { fokus: .66 }], [1, P(-.25, 1.15, .67), P(-EX, 1.130, .08), { fokus: .53 }]], bild(f) { innen(f, { stimmen: 0 }); } },
    // Stille. Dann antwortet die Halden, und die Schleuse geht auf.
    { ...K, dauer: 13.4, mm: 24, blende: .005, wackeln: .3, kam: [[0, P(.02, 1.30, -.86), P(0, 1.04, 1.3), { fokus: 2.1 }], [1, P(.0, 1.24, -.62), P(0, 1.08, 1.3), { fokus: 1.9 }]], bild(f) { innen(f, { stimmen: 0 }); } },
    // Warmes Licht. Jona holt das Foto hervor und dreht es um.
    { ...K, dauer: 11.6, mm: 26, blende: .007, wackeln: .3, kam: [[0, P(-.05, 1.16, 1.10), P(.0, 1.03, -.05), { fokus: 1.0 }], [1, P(.10, 1.13, .92), P(.20, 1.00, .1), { fokus: .62 }]], bild(f) { innen(f, { stimmen: 0 }); } },
    // Letztes Bild
    { ...K, dauer: 18, mm: 50, blende: .006, wackeln: .25, kam: [[0, P(EX - .06, 1.02, .74), P(EX - .075, .937, .365), { fokus: .385 }], [1, P(EX - .072, .985, .60), P(EX - .075, .937, .365), { fokus: .24 }]], bild(f, t) { innen(f, { stimmen: 0 }); f.schwarz = 1 - rampe(t, 14.4, 17.4); } },
  ],
  toene: [
    [.05, k => { k.strom(90, 'lowpass', 10, { laut: .8, ein: 1, weg: 1.4, bis: 240 }); k.flaeche([55, 82.4, 110, 164.8, 220], 18, { laut: .2, ein: 5, weg: 5, hell: [200, 700, 1900, 500] }); }], [9.6, k => k.klick(.2)], [14.6, k => { k.schlag(.5, 40); k.flaeche([73.4, 110, 146.8, 220, 293.7, 440], 18, { laut: .15, ein: 3, weg: 7, hell: [300, 1500, 2400, 300] }); }],
    [30, k => { k.strom(230, 'lowpass', 58, { laut: .07, ein: 1.5, weg: 5 }); k.flaeche([55, 58.3, 82.4], 26, { laut: .1, ein: 5, weg: 6, hell: [140, 320, 160] }); }], [30.6, k => k.atem(true, .05)], [33, k => k.atem(false, .05)], [44, k => k.cluster(330, 12, { laut: .035, spann: 7 })], ...Array.from({ length: 22 }, (_, i) => [47.4 + i * .47, k => k.stoss(2600 - i * 80, 'bandpass', .06 - i * .002, .09, .3, { q: 5, seite: Math.sin(i * 3) * .6 })]),
    [64.8, k => k.stoss(340, 'lowpass', .2, .18, .2)], [66.6, k => { k.klick(.16, -.3); k.stoss(260, 'lowpass', .22, .2, .2); }], [71.2, k => k.atem(true, .13)], [84.6, k => k.herz(.3)], [85.8, k => k.herz(.3)], [87, k => k.herz(.3)], [88, k => k.piep(990, .03)],
    [92, k => k.flaeche([73.4, 110, 146.8, 185, 220, 277.2], 34, { laut: .15, ein: 5, weg: 12, hell: [300, 1700, 2300, 900, 300] })], [93.4, k => k.metall(.14, 190, 2.4)], [95, k => { k.schlag(.7, 44); k.strom(1100, 'bandpass', 3, { laut: .14, ein: .1, weg: 2.4, q: .6, bis: 420 }); }], [97, k => k.flaeche([293.7, 370, 440, 554.4], 26, { laut: .05, ein: 5, weg: 11, hell: [500, 2200, 700], art: 'triangle' })], [104.2, k => k.stoss(3200, 'highpass', .04, .3, .1)], [109, k => k.stoss(3600, 'highpass', .03, .4, .1)],
  ],
};
