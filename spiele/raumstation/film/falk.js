// Henrik Falk: Figur mit Decke, Mütze und Harpune, dazu die Tassen aus seiner Hütte. Für s15 und s18.
import * as T from '../three.min.js';
import { Bau, wuerfeln } from './bau.js';
import { Figur, raumstoff } from './leute.js';

const weich = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
/** Harpune, 1,2 m, Spitze nach +z, Griff im Ursprung */
export function harpune(stoff) {
  const b = new Bau(); b.stil({ f: '#7b5a3a', tafel: 0, rau: .75, met: 0 }); b.kasten(0, -.012, -.16, .042, .075, .40, .016); b.bei(0, -.07, -.03, .35, 0, 0, q => q.kasten(0, -.03, 0, .036, .11, .05, .014)); b.stil({ f: '#50575a', tafel: 0, rau: .4, met: .8 }); b.bei(0, .02, -.05, 1.571, 0, 0, q => q.dreh([[.019, 0], [.019, .50], [.024, .51], [.024, .56], [.016, .565]], 18)); b.stil({ f: '#c8551c', tafel: 0, rau: .6 }); b.kasten(0, -.018, .22, .036, .030, .22, .01);
  b.stil({ f: '#a9aeb0', tafel: 0, rau: .28, met: .95 }); b.rohr([0, .02, .40], [0, .02, .82], .0062, 10); b.bei(0, .02, .82, 1.571, 0, 0, q => q.dreh([[.0065, 0], [.017, .02], [.001, .12]], 4, false)); for (const s of [-1, 1]) b.balken([0, .02, .85], [s * .034, .02, .775], .006, .004); b.stil({ f: '#2a2622', tafel: 0, rau: .9 }); const l = []; for (let i = 0; i < 40; i++) l.push([.026 * Math.cos(i * .9), .02 + .026 * Math.sin(i * .9), .06 + i * .0042]); b.leitung(l, .0036, 6); return b.netz(stoff);
}
/** Falk im Stehen. f.falk mit kopf, arme, greife(); decke = Decke über den Schultern */
export function falk(stoff, haut, { decke = true, haltung = 'steht' } = {}) {
  const e = new Figur('falk', haltung, haut), [, N] = [0, e.h.hals], b = new Bau();
  // Mütze
  const m = new Bau(); m.stil({ f: '#4a3a30', tafel: 0, rau: .95, met: 0 }); m.sdf((x, y, z) => { const a = Math.atan2(x, z), l = Math.hypot(x / .088, (y - .188) / .098, (z + .010) / .104); let d = (l - 1) * .088 + .0016 * Math.sin(a * 46); d = Math.max(d, .188 - y - Math.max(0, -z) * .28); const r = Math.hypot(x / .092, (z + .008) / .107); return weich(d, Math.max((r - 1) * .092 + .0022 * Math.sin(a * 46), Math.abs(y - .198 + Math.max(0, -z) * .28) - .020), .008); }, [-.12, .12, -.14], [.12, .31, .12], .0062); e.kopf.add(m.netz(stoff));
  // Schal und Decke: Mantelform mit Falten, vorn offen
  b.stil({ f: '#6b2f22', tafel: 0, rau: .95, met: 0 }); b.sdf((x, y, z) => { const r = Math.hypot(x, z * 1.02), a = Math.atan2(x, z); return Math.hypot(r - .088, (y - N[1] + .012 - .012 * Math.sin(a * 2 + 1)) * .75) - .030 - .004 * Math.sin(a * 9 + y * 70); }, [-.15, N[1] - .08, -.15], [.15, N[1] + .07, .15], .0095);
  if (decke) { b.stil({ f: '#5f6a63', tafel: 0, rau: .98, met: 0 }); b.sdf((x, y, z) => { const Y = N[1] - .115, k = Math.max(0, Y - y), a = Math.atan2(x, z + .02), falte = (.012 * Math.sin(a * 11 + y * 3) + .006 * Math.sin(a * 23 + y * 7)) * Math.min(1, k * 4), q = Math.max(-.165, Math.min(.165, x)), schulter = Math.hypot(x - q, y - Y, (z + .012) * .82) - .128, rx = .290 + k * .10, rz = .150 + k * .13, l = Math.hypot(x / rx, (z + .012) / rz), rock = Math.max((l - 1) * rz - falte, y - Y); let d = weich(schulter, rock, .05); d = Math.max(d, -(d + .022), .56 + .03 * Math.sin(a * 5) - y); return Math.max(d, (.62 + .10 * k - Math.abs(a)) * .16); }, [-.44, .50, -.36], [.44, N[1] + .05, .36], .0125); }
  e.gruppe.add(b.netz(stoff)); return e;
}
/** Sechs Emailtassen an einer Hakenleiste. Fünf hängen kopfüber, die sechste richtig herum. Leiste entlang x, Wand bei z = 0 */
export function tassen(stoff) {
  const b = new Bau(), z = wuerfeln(6); b.stil({ f: '#6b4a2c', tafel: 0, rau: .8, met: 0 }); b.kasten(0, .06, .012, .98, .07, .022, .006); const N = ['#b9bdb8', '#8fa3a8', '#a34a2c', '#c3a14a', '#6f8468', '#d6d2c4'];
  for (let i = 0; i < 6; i++) { const x = -.40 + i * .16, auf = i === 5; b.stil({ f: '#8d9290', tafel: 0, met: .85, rau: .35 }); b.leitung([[x, .06, .02], [x, .055, .05], [x, .035, .058], [x, .03, .045]], .0035, 7); b.bei(x, -.015, .062, auf ? 0 : 3.1416, 0, z(-.05, .05), q => { q.stil({ f: N[i], tafel: 0, rau: .3, met: .05 }); q.dreh([[.001, -.040], [.034, -.040], [.037, -.034], [.0385, .040], [.0360, .040], [.034, -.030], [.001, -.032]], 32); q.stil({ f: '#1c1f20', tafel: 0, rau: .4 }); q.reif([[.0365, .038], [.0395, .038], [.0395, .042], [.0365, .042]], 32); q.leitung(Array.from({ length: 9 }, (_, k) => { const w = -1.3 + k / 8 * 2.6; return [.036 + Math.cos(w) * .024, Math.sin(w) * .024, 0]; }), .0042, 7); }); if (!auf) { b.stil({ f: '#b8b2a4', tafel: 0, rau: .9, em: 0 }); b.kasten(x, .066, .024, .07, .022, .002); } }
  return b.netz(stoff);
}
/** Mund und Lider aus Pegel und Zeit */
export function lebt(f, haut, spricht, { muede = .2 } = {}) { const u = haut.userData, t = f.t, b = t % 4.3; u.mund.value = spricht ? Math.min(1, .05 + f.pegel * 1.2) * (.65 + .35 * Math.sin(t * 16) ** 2) : 0; u.lid.value = Math.max(muede, b < .17 ? 1 - Math.abs(b - .085) / .085 : 0); }
export { raumstoff };
