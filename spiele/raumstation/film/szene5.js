// s05_container: Container 112. Es klopft, jemand fragt, die Riegel gehen auf. 46 Sekunden, Mitte von Kapitel 4.
import * as T from '../three.min.js';
import { rampe } from './abspieler.js';
import { allgemein } from '../material.js';
import { Bau } from './bau.js';
import { einmal } from './szene3.js';
import { buehne } from './ort.js';

// Bühne: Ursprung in der Mitte des Containers, +z zeigt aus der Tür heraus, Türebene bei z = 2.84, Angeln bei x = -1.08 und 1.08
const v = new T.Vector3(), E = { ort: 'raum', buehne: true }, ANGEL = [1.08, 2.84], ZU = [1.885, -2.234], KLOPF = [5.2, 6.2, 7.2], RIEGEL = [17.2, 19.0, 20.6], AUF = 31.4;
/** Türen des Containers: 0 = zu, 1 = ganz offen (Zustand, in dem der Raum gebaut ist) */
export function containertuer(raum, links, rechts) { [['container_l', links], ['container_r', rechts]].forEach(([n, k], i) => { const d = raum.beweglich[n]?.userData.dreh; if (d) d.rotation.y = ZU[i] * (1 - k); }); }

/** Vier lange Finger, die sich um eine Türkante legen. Gelenke entlang +x, Krallen am Ende */
function finger(stoff) {
  const g = new T.Group(), kette = [], L = [.15, .13, .11];
  for (let i = 0; i < 4; i++) { const w = new T.Group(); w.position.y = i * .082; w.rotation.x = (i - 1.5) * .10; g.add(w); let an = w; const glieder = [];
    L.forEach((l, k) => { const s = new T.Group(), b = new Bau(), r = .0165 - k * .0026; l *= 1 - .09 * Math.abs(i - 1.3); b.stil({ f: '#2a1512', tafel: 0, rau: .5, met: 0 }); b.sdf((x, y, z) => { const h = Math.max(0, Math.min(1, x / l)); const knoten = .0045 * Math.exp(-(((x - .002) / .022) ** 2)); return Math.hypot(x - h * l, y, z) - (r * (1 - .25 * h) + knoten) + .0004 * Math.sin(x * 210 + y * 260) + .0006 * Math.sin(Math.atan2(y, z) * 5 + x * 24); }, [-.03, -.032, -.032], [l + .03, .032, .032], .0052);
      if (k === 2) { b.stil({ f: '#0d0a09', tafel: 0, rau: .22, met: .1 }); b.sdf((x, y, z) => { const h = Math.max(0, Math.min(1, (x - l) / .085)); return Math.hypot(x - l - h * .085, y, z + .020 * h * h) - .0105 * (1 - h) - .0008; }, [l - .02, -.02, -.045], [l + .1, .02, .02], .0045); }
      s.add(b.netz(stoff)); an.add(s); glieder.push(s); if (k < 2) { const n = new T.Group(); n.position.x = l; s.add(n); an = n; } }); kette.push(glieder); }
  /** k = 0: gestreckt hinter der Kante, 1: um die Kante gelegt */
  return { gruppe: g, greife(k, t) { kette.forEach((c, i) => { const q = rampe(k * 1.9 - i * .28, 0, 1), z = .03 * Math.sin(t * 2.3 + i * 1.7) * q; c[0].rotation.y = -1.75 + .36 * q + z; c[1].rotation.y = .25 + 1.0 * q; c[2].rotation.y = .1 + .16 * q + z * 2; c[0].position.z = -.075 - .28 * (1 - q); }); } };
}
const ruck = (g, t0, w = 1) => g > t0 ? w * Math.exp(-(g - t0) * 9) * Math.cos((g - t0) * 48) : 0;
function stand(f) {          // Türen und Licht aus der Zeit
  const g = f.t, r = f.spiel.raum, klopf = KLOPF.reduce((a, t) => a + ruck(g, t, .012), 0) + RIEGEL.reduce((a, t) => a + ruck(g, t, .010), 0), spalt = .115 * rampe(g, 21.4, 23.6) + .035 * rampe(g, 27.6, 29), weit = rampe(g, AUF, AUF + 2.6);
  f.kr = Math.min(1, Math.abs(klopf) * .6 + spalt + (1 - spalt) * weit); containertuer(r, Math.abs(klopf) * .4 + .92 * rampe(g, AUF + .5, AUF + 3.2), f.kr); allgemein.strom.value = .62 - .30 * rampe(g, 16, 22) + .04 * Math.sin(g * 13) * Math.sin(g * 5.1);
  const a = f.kr * 2.234, F = f.finger.gruppe; F.position.set(ANGEL[0] - 1.115 * Math.cos(a), 1.38, ANGEL[1] + 1.115 * Math.sin(a)); F.rotation.y = a; F.visible = g > 23.4 && g < AUF + 1.6; f.finger.greife(rampe(g, 24.2, 27.2) * (1 - rampe(g, AUF + .8, AUF + 1.5)), g);
}
const vor = (f, x, z) => { const [X, , Z] = f.b.a(x, 0, z); return [X, Z]; };

export const s05 = {
  id: 's05_container', zeilen: [[11.4, 's05_1'], [42.0, 's05_2']],
  async vorbereiten(f) { const s = f.spiel, p = s.raum.punkte.container || [5.3, .13, .3], b = f.b = buehne(f, [p[0], 0, p[2]], -.24435); f.finger = finger(b.stoff); b.dazu(f.finger.gruppe); b.fertig(); f.jaeger = await s.aliens?.darsteller?.('jaeger'); if (f.jaeger) f.jaeger.netz.visible = false; },
  async ende(f) { containertuer(f.spiel.raum, 1, 1); f.jaeger?.weg(); f.b?.weg(); },
  einstellungen: [
    // Licht streift den Container. Etwas klopft, dreimal.
    { ...E, dauer: 9.6, mm: 30, blende: .003, wackeln: .35, kam: [[0, [-1.95, 1.78, 6.7], [-.55, 1.6, 2.4], { fokus: 4.4 }], [1, [-1.45, 1.60, 5.2], [-.05, 1.42, 2.84], { fokus: 2.8 }]], bild(f, t) { stand(f); f.schwarz = rampe(t, .2, 1.6); const s = -3 + 3.1 * rampe(t, .4, 4.6); f.scheinwerfer(f.b.a(-2.2, 4.6, 7.2), f.b.a(s, 1.2, 2.8), [1, .93, .80], 40, .26); f.stoss = KLOPF.reduce((a, k) => a + (f.t > k ? .5 * Math.exp(-(f.t - k) * 6) : 0), 0); } },
    // Eine Männerstimme fragt von innen
    { ...E, dauer: 7, mm: 42, blende: .008, wackeln: .3, kam: [[0, [-.72, 1.48, 4.35], [.08, 1.42, 2.84], { fokus: 1.7 }], [1, [-.42, 1.48, 3.95], [.06, 1.44, 2.84], { fokus: 1.2 }]], bild(f) { stand(f); f.scheinwerfer(f.b.a(-1.9, 2.7, 5.2), f.b.a(.1, 1.4, 2.84), [1, .90, .74], 15, .42); } },
    // Die Riegel gehen auf, einer nach dem anderen
    { ...E, dauer: 7.4, mm: 40, blende: .008, wackeln: .3, kam: [[0, [-.85, .62, 4.15], [.1, 1.02, 2.84], { fokus: 1.6 }], [1, [-.62, .80, 4.20], [.05, 1.30, 2.84], { fokus: 1.6 }]], bild(f) { stand(f); f.scheinwerfer(f.b.a(-1.9, 2.7, 5.2), f.b.a(.1, 1.3, 2.84), [1, .88, .70], 13, .42); f.stoss = RIEGEL.reduce((a, k) => a + (f.t > k ? .6 * Math.exp(-(f.t - k) * 7) : 0), 0); } },
    // Lange Finger legen sich um die Türkante
    { ...E, dauer: 7.2, mm: 52, blende: .012, wackeln: .3, kam: [[0, [-.52, 1.62, 4.05], [.12, 1.52, 3.05], { fokus: 1.15 }], [1, [-.36, 1.60, 3.90], [.12, 1.54, 3.10], { fokus: .92 }]], bild(f) { stand(f); f.scheinwerfer(f.b.a(-1.7, 2.5, 4.6), f.b.a(.1, 1.5, 3.0), [1, .86, .68], 13, .42); } },
    // Er richtet sich auf, viel zu hoch
    { ...E, dauer: 8.6, mm: 24, blende: .004, wackeln: .4, kam: [[0, [-1.62, .86, 5.10], [.0, 1.15, 2.7], { fokus: 3.0 }], [.45, [-1.64, .82, 5.06], [.0, 1.20, 2.8], { fokus: 2.8 }], [.72, [-1.74, .80, 5.05], [-.05, 1.72, 3.2], { fokus: 2.5 }], [1, [-1.70, .80, 5.0], [-.05, 1.82, 3.3], { fokus: 2.4 }]], bild(f, t) { stand(f);
      const j = f.jaeger; if (j) { j.netz.visible = true; einmal(f, 'da', true, () => { const [x, z] = vor(f, 0, 1.0); j.boden = () => .13; j.vier = 1; j.setze(x, null, z, -.244); }); einmal(f, 'raus', t > 2.4, () => { const [x, z] = vor(f, -.05, 3.05); j.boden = null; j.boden = (X, Z) => f.spiel.raum.boden(X, Z); j.gehe(x, z, 1.05); }); j.vier = 1 - rampe(t, 4.6, 6.8); if (t > 5) j.schau(v.set(...f.b.a(-1.8, 1.0, 5))); j.erregt = .3; }
      f.scheinwerfer(f.b.a(-2.1, 3.6, 5.6), f.b.a(0, 1.3, 3.1), [1, .84, .66], 26, .42); f.stoss = t > .3 && t < 3 ? .12 : 0; } },
    // Der Brustkorb klappt auf. Von dort kommt die Stimme.
    { ...E, dauer: 7, mm: 40, blende: .010, wackeln: .5, kam: [[0, [-1.35, 1.42, 4.75], [-.05, 1.72, 3.4], { fokus: 1.7 }], [1, [-.98, 1.46, 4.42], [-.05, 1.60, 3.4], { fokus: 1.2 }]], bild(f, t) { stand(f); const j = f.jaeger; if (j) { j.netz.visible = true; einmal(f, 'nah', true, () => { j.halt(); j.vier = 0; const [x, z] = vor(f, -.05, 3.35); j.setze(x, null, z, -.244 - .66); }); j.schau(v.set(...f.b.a(-1.1, 1.6, 4.6))); j.maul = rampe(t, .7, 1.7) * (.78 + .22 * f.pegel); j.erregt = .5 + .5 * f.pegel; } f.scheinwerfer(f.b.a(-.9, 3.3, 5.2), f.b.a(0, 1.5, 3.3), [1, .80, .62], 11, .42); f.stoss = .10 * rampe(t, .7, 2) + .25 * f.pegel; f.schwarz = t > 6.2 ? 0 : 1; } },
  ],
  toene: [
    [.05, k => { k.flaeche([36.7, 55], 24, { laut: .18, ein: 3, weg: 3, hell: [120, 240, 160] }); k.strom(190, 'lowpass', 46, { laut: .12, ein: 1.5, weg: 1 }); }], [.4, k => { k.strom(420, 'bandpass', 4.4, { laut: .16, ein: .6, weg: 1.2, q: 3, bis: 560 }); k.metall(.2, 49, 4); }], [3.4, k => k.metall(.10, 92, 5, -.5)],
    ...KLOPF.map(t => [t, k => { k.schlag(1.1, 62); k.metall(.42, 118, 2.2, .1); k.stoss(900, 'lowpass', .4, .10, .3); }]), [9.2, k => k.atem(true, .06)], [13.6, k => k.metall(.05, 210, 4, .3)], ...[13.4, 14.6, 15.7, 16.6].map(t => [t, k => k.herz(.4)]),
    ...RIEGEL.map((t, i) => [t, k => { k.metall(.5, 146 - i * 14, 1.6, .15); k.schlag(.9, 54); k.stoss(2100, 'bandpass', .3, .07, .4, { q: 3 }); }]), [21.4, k => { k.strom(520, 'bandpass', 2.4, { laut: .20, ein: .2, weg: .5, q: 9, bis: 340 }); k.metall(.12, 73, 4); }],
    [23.8, k => { k.cluster(554, 8, { laut: .05, spann: 6, ziel: 1 }); }], ...[24.9, 25.5, 26.0, 26.6].map((t, i) => [t, k => { k.stoss(2900 - i * 260, 'bandpass', .12, .05, .1, { q: 5 }); k.metall(.05, 480 - i * 40, 1); }]), [27.6, k => k.strom(480, 'bandpass', 1.4, { laut: .16, ein: .1, weg: .4, q: 9, bis: 360 })],
    [AUF, k => { k.schlag(1.2, 34); k.metall(.45, 52, 5); k.strom(380, 'bandpass', 2.8, { laut: .26, ein: .05, weg: .8, q: 5, bis: 240 }); }], [AUF + .1, k => k.flaeche([32.7, 34.6, 49], 13, { laut: .26, ein: 1, weg: 1.5, hell: [140, 380, 500] })], [33.8, k => k.schlag(.8, 46)], [34.6, k => k.schlag(.8, 44)], [35.3, k => k.schlag(.8, 46)], [36, k => { k.reissen(.10, 2.4, 60); }], [37.4, k => k.cluster(740, 8, { laut: .06, spann: 7, ziel: 1 })],
    [39.5, k => { k.reissen(.42, 1.3, 70); k.schlag(1.3, 38); }], [44.6, k => k.reissen(.25, 1, 60)], [44.95, k => { k.schlag(1.25, 28); k.metall(.4, 44, 4); }],
  ],
};
