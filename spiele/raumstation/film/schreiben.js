// Eddas Handschrift: Blockbuchstaben aus Strichen, die vor der Kamera entstehen. Kreide auf Tafel oder Schmierfett auf Glas.
import * as T from '../three.min.js';
import { wuerfeln } from './bau.js';

// Striche je Buchstabe in einem Feld 0..1 (x) mal 0..1 (y nach oben)
const S = {
  ',': '.12,.08 .02,-.16',
  A: '0,0 .4,1 .8,0|.15,.38 .66,.36', Ä: '0,0 .4,.86 .8,0|.15,.34 .66,.32|.2,1.06 .22,1.12|.56,1.06 .58,1.12', Ö: '.4,.86 .08,.7 0,.38 .18,.05 .46,0 .74,.22 .76,.58 .4,.86|.2,1.06 .22,1.12|.54,1.06 .56,1.12', Ü: '0,.86 .03,.25 .3,0 .62,.18 .68,.86|.14,1.06 .16,1.12|.5,1.06 .52,1.12', B: '0,0 0,1 .5,.95 .6,.76 .45,.55 0,.52|.45,.52 .7,.3 .55,.04 0,0', C: '.75,.82 .45,1 .12,.8 0,.45 .15,.1 .45,0 .78,.16', D: '0,0 0,1 .4,.95 .72,.65 .7,.3 .4,.03 0,0',
  E: '.65,1 0,.97 0,0 .68,.02|0,.52 .5,.54', F: '.65,1 0,.97 0,0|0,.52 .5,.54', G: '.75,.82 .42,1 .1,.8 0,.4 .16,.06 .5,0 .76,.18 .76,.45 .45,.44', H: '0,0 0,1|.72,0 .7,1|0,.5 .7,.54', I: '.1,0 .12,1',
  J: '.55,1 .55,.2 .35,0 .05,.14', K: '0,0 0,1|.65,1 .02,.45 .7,0', L: '0,1 0,0 .62,.03', M: '0,0 .08,1 .45,.35 .82,1 .9,0', N: '0,0 .03,1 .68,0 .7,1', O: '.4,1 .08,.8 0,.42 .18,.05 .46,0 .74,.25 .76,.65 .4,1',
  P: '0,0 0,1 .5,.96 .66,.74 .48,.5 0,.46', R: '0,0 0,1 .5,.96 .64,.75 .46,.54 0,.5|.3,.5 .7,0', S: '.66,.86 .4,1 .1,.86 .12,.62 .55,.42 .64,.16 .36,0 .02,.14', T: '0,.97 .8,1|.4,.98 .38,0', U: '0,1 .03,.25 .3,0 .62,.18 .68,1', V: '0,1 .38,0 .76,1', W: '0,1 .22,0 .48,.7 .72,0 .98,1', Z: '0,.97 .7,1 .02,0 .72,.03', '.': '.1,.02 .14,.05 .1,.02',
};
/** Punktfolge über alle Zeilen: [[x, y, neu], …] in Tafelkoordinaten 0..1 */
function bahn(zeilen, { links = .1, oben = .74, hoehe = .15, abstand = .24 } = {}, seite = 2) {
  const p = [], z = wuerfeln(1313);
  zeilen.forEach((zeile, r) => { let x = links; const b = hoehe / seite; for (const c of zeile) { if (c === ' ') { x += b * .62; continue; } const kipp = z(-.03, .03), hub = z(-.012, .012), g = z(.93, 1.06); let breit = 0;
    for (const s of S[c].split('|')) { const e = s.split(' ').map(q => q.split(',').map(Number)); let alt = null; for (const [u, v] of e) { breit = Math.max(breit, u); const q = [x + (u + kipp * v) * b * g, oben - r * abstand + hub + v * hoehe * g]; const n = alt ? Math.max(1, Math.ceil(Math.hypot((q[0] - alt[0]) * seite, q[1] - alt[1]) / .006)) : 1; for (let i = 1; i <= n; i++) p.push(alt ? [alt[0] + (q[0] - alt[0]) * i / n, alt[1] + (q[1] - alt[1]) * i / n, 0] : [...q, 1]); alt = q; } }
    x += (breit + .3) * b; } });
  return p;
}
export class Schreiber {
  constructor(zeilen, { breite = 1024, hoehe = 512, fett = false, dick = fett ? 11 : 5.4, lage } = {}) {
    this.c = document.createElement('canvas'); this.c.width = breite; this.c.height = hoehe; this.g = this.c.getContext('2d'); this.fett = fett; this.dick = dick; this.punkte = bahn(zeilen, lage, breite / hoehe); this.n = 0; this.tex = new T.CanvasTexture(this.c); this.leeren();
  }
  leeren() { const { g, c } = this, z = wuerfeln(7); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); if (!this.fett) for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(255,255,255,${z(.01, .035)})`; g.lineWidth = z(6, 46); const x = z(0, c.width), y = z(0, c.height); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + z(-200, 200), y + z(-80, 80), x + z(-300, 300), y + z(-60, 60)); g.stroke(); } this.n = 0; this.tex.needsUpdate = true; }
  /** k = 0..1; liefert die Stiftspitze [x, y] und ob sie gerade aufliegt */
  bis(k) {
    const ziel = Math.round(k * this.punkte.length); if (ziel < this.n) this.leeren(); const { g, c, fett } = this, z = wuerfeln(this.n * 31 + 5);
    for (; this.n < ziel; this.n++) { const [x, y, neu] = this.punkte[this.n], X = x * c.width, Y = (1 - y) * c.height; g.fillStyle = g.strokeStyle = '#fff'; const r = this.dick;
      if (fett) {          // Fingerkuppe: feste Rillen ziehen durch das Fett, der Rand bleibt weich
        const v = this.n && !neu ? this.punkte[this.n - 1] : [x, y], U = v[0] * c.width, V = (1 - v[1]) * c.height, q = wuerfeln(99); g.lineCap = 'round';
        for (let i = 0; i < 22; i++) { const w = i * 2.39996, d = r * .86 * Math.sqrt((i + .5) / 22), a = Math.cos(w) * d, b = Math.sin(w) * d; g.globalAlpha = q(.10, .5); g.lineWidth = r * q(.16, .5); g.beginPath(); g.moveTo(U + a, V + b); g.lineTo(X + a + .01, Y + b); g.stroke(); }
      } else for (let i = 0; i < 9; i++) { g.globalAlpha = z(.12, .6); const w = z(0, 6.28), q = r * Math.sqrt(z()); g.beginPath(); g.arc(X + Math.cos(w) * q, Y + Math.sin(w) * q, z(.6, 2.2), 0, 7); g.fill(); }
      this.tex.needsUpdate = true; }
    const p = this.punkte[Math.min(ziel, this.punkte.length - 1)]; return [p[0], p[1], this.punkte[Math.min(ziel, this.punkte.length - 1)][2]];
  }
}
