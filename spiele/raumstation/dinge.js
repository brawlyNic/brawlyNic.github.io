// Kleine Gegenstände, die man bei Aufgaben in die Hand nimmt oder in Schubladen findet. Mitte des Griffs im Ursprung, lange Achse y. Maße in Metern.
import * as T from './three.min.js';
import { nahlicht } from './haende.js';
import { Bau, wuerfeln } from './film/bau.js';

const ORANGE = '#c8551c', DUNKEL = '#1c2023', STAHL = '#8d9290', HELL = '#b9bdb8';
const BAUPLAN = {
  /** Energiezelle: Zylinder mit Leuchtband und Bügel, 26 cm */
  zelle(b) { b.stil({ f: '#3a4246', tafel: 0, rau: .5, met: .5 }); b.dreh([[.034, -.13], [.040, -.125], [.040, -.085], [.034, -.08], [.034, .08], [.040, .085], [.040, .12], [.030, .132]], 28); b.stil({ f: '#6fe9ff', em: 2.4, tafel: 0 }); b.dreh([[.0352, -.066], [.0352, -.034]], 28); b.dreh([[.0352, .034], [.0352, .066]], 28); b.stil({ f: ORANGE, tafel: 0, rau: .6, met: .1 }); b.dreh([[.0412, .092], [.0412, .112]], 28); b.leitung([[-.026, .13, 0], [-.026, .158, 0], [.026, .158, 0], [.026, .13, 0]], .005, 8); b.stil({ f: '#d8a545', tafel: 0, rau: .3, met: .9 }); for (let i = 0; i < 3; i++) { const a = i * 2.094; b.kasten(Math.cos(a) * .018, -.136, Math.sin(a) * .018, .008, .014, .008, .002); } },
  /** Schmelzsicherung mit zwei Messern, 12 cm */
  sicherung(b) { b.stil({ f: '#d9d4c4', tafel: 0, rau: .4, met: 0 }); b.dreh([[.017, -.034], [.019, -.030], [.019, .030], [.017, .034]], 24); b.stil({ f: ORANGE, tafel: 0, rau: .5, met: 0 }); b.dreh([[.0195, -.008], [.0195, .008]], 24); b.stil({ f: '#c98a4a', tafel: 0, rau: .28, met: .95 }); for (const s of [-1, 1]) { b.dreh([[.0205, s * .037 - .007], [.0205, s * .037 + .007]], 24); b.kasten(0, s * .056, 0, .020, .032, .005, .001); } },
  /** Befehlsschlüssel, flacher Griff, 9 cm */
  schluessel(b) { b.stil({ f: '#a8322a', tafel: 0, rau: .5, met: .1 }); b.kasten(0, .012, 0, .034, .030, .009, .003); b.stil({ f: STAHL, tafel: 0, rau: .25, met: .95 }); b.rohr([0, -.004, 0], [0, -.056, 0], .0042, 12); for (const y of [-.034, -.044, -.052]) b.kasten(.006, y, 0, .009, .005, .003, .001); },
  /** Magazin und Schachtel Patronen */
  munition(b) { b.stil({ f: '#3f4a38', tafel: 0, rau: .7, met: .1 }); b.kasten(0, 0, 0, .105, .055, .070, .006); b.stil({ f: ORANGE, tafel: 0, rau: .6 }); b.kasten(0, .004, 0, .107, .012, .072, .004); b.stil({ f: '#cfcabb', tafel: 0, rau: .8 }); b.kasten(0, -.012, .0352, .06, .018, .002, .0005); b.stil({ f: DUNKEL, tafel: 0, rau: .5 }); b.kasten(0, .030, 0, .088, .008, .054, .003); },
  /** Schraubenschlüssel, 24 cm, Maul unten */
  schrauber(b) { b.stil({ f: STAHL, tafel: 0, rau: .3, met: .95 }); b.kasten(0, .02, 0, .019, .20, .008, .003); b.dreh([[.018, .108], [.018, .116]], 20); for (const s of [-1, 1]) b.bei(s * .012, -.098, 0, 0, 0, s * .35, q => q.kasten(0, 0, 0, .014, .044, .010, .003)); b.kasten(0, -.078, 0, .036, .016, .010, .003); b.stil({ f: '#7e1f18', tafel: 0, rau: .75, met: 0 }); b.kasten(0, .035, 0, .022, .10, .012, .004); },
  /** Hammer, Kopf unten in y, 30 cm */
  hammer(b) { b.stil({ f: ORANGE, tafel: 0, rau: .7, met: 0 }); b.rohr([0, .13, 0], [0, -.13, 0], .013, 14, .011); b.stil({ f: DUNKEL, tafel: 0, rau: .85 }); b.rohr([0, .14, 0], [0, .02, 0], .0155, 14); b.stil({ f: '#4d5458', tafel: 0, rau: .4, met: .9 }); b.kasten(0, -.15, 0, .032, .042, .115, .006); },
  /** Rolle Dichtband */
  band(b) { b.stil({ f: HELL, tafel: 0, rau: .45, met: .5 }); b.bei(0, 0, 0, 1.571, 0, 0, q => q.reif([[.030, -.024], [.055, -.024], [.055, .024], [.030, .024]], 32)); b.stil({ f: ORANGE, tafel: 0, rau: .7 }); b.bei(0, 0, 0, 1.571, 0, 0, q => q.reif([[.026, -.022], [.0302, -.022], [.0302, .022], [.026, .022]], 32)); },
  /** Tonband mit der Aufschrift Gießlieder */
  kassette(b) { b.stil({ f: '#2a2f31', tafel: 0, rau: .5 }); b.kasten(0, 0, 0, .10, .064, .012, .003); b.stil({ f: '#d8c9a0', tafel: 0, rau: .8 }); b.kasten(0, .008, .0062, .084, .030, .001, .0003); b.stil({ f: '#e6e2d6', tafel: 0, rau: .5 }); for (const s of [-1, 1]) b.bei(s * .021, -.012, .0062, 1.571, 0, 0, q => q.dreh([[.0065, 0], [.0065, .0012], [0, .0012]], 14)); },
  /** Probenröhrchen mit dunklem Gewebe, 11 cm */
  probe(b) { b.stil({ f: '#2a93a8', tafel: 0, rau: .12, met: 0, em: .16 }); b.dreh([[.017, -.045], [.019, -.040], [.019, .040]], 24); b.stil({ f: '#1a0d18', tafel: 0, rau: .25 }); b.dreh([[.0194, -.030], [.0196, -.012], [.0192, .004]], 24); b.stil({ f: '#23292b', tafel: 0, rau: .5, met: .4 }); b.dreh([[.022, .040], [.0225, .043], [.0225, .058], [.020, .062]], 24); b.dreh([[.0205, -.054], [.022, -.050], [.022, -.040]], 24); },
  /** Bergungslampe, Schalter hinten */
  lampe(b) { b.stil({ f: DUNKEL, tafel: 0, rau: .6, met: .3 }); b.dreh([[.017, -.07], [.019, -.066], [.019, .05], [.028, .07], [.030, .094]], 24); b.stil({ f: '#eaf6ff', em: 3, tafel: 0 }); b.dreh([[.026, .093], [0, .095]], 24); },
  /** Stoffbündel, Hemd oder Lappen */
  stoff(b) { const z = wuerfeln(31); b.stil({ f: '#5c6a70', tafel: 0, rau: .95, met: 0 }); b.sdf((x, y, w) => { const d = Math.hypot(x / 1.7, y * 1.35, w / 1.25) - .055; return d * .7 + .006 * Math.sin(x * 60 + Math.sin(w * 45) * 2) + .005 * Math.sin(w * 70 + y * 40 + z() * 0); }, [-.13, -.07, -.11], [.13, .07, .11], .009); },
  /** Brennstab, kurz, mit Bügel oben */
  stab(b) { b.stil({ f: STAHL, tafel: 0, rau: .35, met: .9 }); b.dreh([[.03, -.30], [.052, -.29], [.052, -.22], [.040, -.20]], 24); b.stil({ f: '#5fe0ff', em: 3, tafel: 0 }); b.dreh([[.038, -.20], [.038, .10]], 24); b.stil({ f: STAHL, tafel: 0, rau: .35, met: .9 }); b.dreh([[.040, .10], [.052, .12], [.052, .20], [.02, .22]], 24); b.stil({ f: ORANGE, tafel: 0, rau: .6 }); b.leitung([[-.045, .20, 0], [-.045, .28, 0], [.045, .28, 0], [.045, .20, 0]], .010, 8); },
  /** Dose, Verbandspäckchen */
  dose(b) { b.stil({ f: HELL, tafel: 0, rau: .5, met: .2 }); b.dreh([[.030, -.05], [.032, -.046], [.032, .040], [.029, .046]], 24); b.stil({ f: '#a8322a', tafel: 0, rau: .6 }); b.dreh([[.0324, -.02], [.0324, .012]], 24); },
};
/** Fertiges Netz, stoff aus film/leute.js raumstoff(). Danach spiel.beleuchte() */
export function ding(name, stoff) { const b = new Bau(); BAUPLAN[name](b); const g = new T.Group(); g.add(b.netz(stoff)); g.name = name; return g; }
export const DINGE = Object.keys(BAUPLAN);

/** Beschriebenes Blatt, hochkant 15 x 21 cm, Schrift zeigt nach +z, oben gegriffen wird unten rechts */
export function blatt(zeilen = [], { b = .15, h = .21, f = '#d8d0b8', saat = 7 } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / b); const g = c.getContext('2d'), z = wuerfeln(saat); g.fillStyle = f; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(70,50,25,${z(.01, .06)})`; g.fillRect(z(0, 512), z(0, c.height), z(1, 5), z(1, 3)); } g.strokeStyle = 'rgba(50,80,110,.25)'; g.lineWidth = 1.5; for (let y = 90; y < c.height - 30; y += 44) { g.beginPath(); g.moveTo(34, y); g.lineTo(478, y); g.stroke(); }
  // Handschrift: echte Worte oben, darunter nur Schriftzüge
  g.fillStyle = g.strokeStyle = '#26303c'; g.font = '600 40px Saira, "Arial Narrow", sans-serif'; zeilen.forEach((t, i) => g.fillText(t, 38, 80 + i * 44, 436)); g.lineWidth = 2.6; g.lineCap = 'round';
  for (let y = 80 + zeilen.length * 44; y < c.height - 60; y += 44) { let x = 38; const ende = z(300, 474); while (x < ende) { const w = z(22, 70); g.beginPath(); for (let k = 0; k <= w; k += 3) { const yy = y - 7 + Math.sin(k * .55 + z(0, 1)) * z(3, 9); k ? g.lineTo(x + k, yy) : g.moveTo(x + k, yy); } g.stroke(); x += w + z(9, 16); } }
  const k = g.createLinearGradient(0, 0, 512, 0); k.addColorStop(.48, 'rgba(0,0,0,0)'); k.addColorStop(.5, 'rgba(60,45,20,.35)'); k.addColorStop(.52, 'rgba(255,255,255,.2)'); k.addColorStop(.54, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 512, c.height);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const geo = new T.PlaneGeometry(b, h, 8, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / b * 2, y = p.getY(i) / h * 2; p.setZ(i, .006 * x * x + .010 * Math.max(0, x + y - 1.1) ** 2 - .004 * Math.abs(x)); } geo.computeVertexNormals();
  const m = new T.Mesh(geo, nahlicht(new T.MeshStandardMaterial({ map: t, roughness: .9, metalness: 0, side: T.DoubleSide }), 5)), o = new T.Group(); o.add(m); o.name = 'blatt'; return o;
}
